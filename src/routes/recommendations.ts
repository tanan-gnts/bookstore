
import { generateEmbedding } from "../services/embeddings";

const RECOMMENDATION_MODEL =
    "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

type CandidateBook = {
    id: number;
    title: string;
    author: string;
    description: string;
    price_cents: number;
    stock: number;
};

export async function handleRecommendations(
    request: Request,
    env: Env
): Promise<Response> {
    const clientIp = request.headers.get("CF-Connecting-IP");

    if (!clientIp) {
        return Response.json(
            {
                error: {
                    code: "CLIENT_IP_UNAVAILABLE",
                    message: "Unable to identify the request source."
                }
            },
            { status: 400 }
        );
    }

    const { success } = await env.RECOMMENDATION_LIMITER.limit({
        key: clientIp
    });

    if (!success) {
        return Response.json(
            {
                error: {
                    code: "RATE_LIMIT_EXCEEDED",
                    message: "Too many recommendation requests. Try again later."
                }
            },
            {
                status: 429,
                headers: {
                    "Retry-After": "60"
                }
            }
        );
    }

    let body: { query?: unknown };

    try {
        body = await request.json() as { query?: unknown };
    } catch {
        return Response.json(
            {
                error: {
                    code: "INVALID_INPUT",
                    message: "A valid JSON body is required."
                }
            },
            { status: 400 }
        );
    }

    if (
        typeof body.query !== "string" ||
        !body.query.trim() ||
        body.query.length > 500
    ) {
        return Response.json(
            {
                error: {
                    code: "INVALID_INPUT",
                    message: "A query of 1-500 characters is required."
                }
            },
            { status: 400 }
        );
    }

    try {
        const query = body.query.trim();

        const embedding = await generateEmbedding(env, query);

        const matches = await env.VECTORIZE.query(embedding, {
            topK: 10,
            returnMetadata: "none"
        });

        const ids = [...new Set(
            (matches.matches ?? [])
                .map((match) => match.id)
                .filter((id) => /^\d+$/.test(id))
                .map(Number)
                .filter((id) => Number.isSafeInteger(id) && id > 0)
        )];

        if (ids.length === 0) {
            return Response.json({
                recommendations: [],
                message: "No matching books found."
            });
        }

        const placeholders = ids.map(() => "?").join(",");
        const ordering = ids.map(() => "WHEN ? THEN ?").join(" ");

        const result = await env.bookstore.prepare(`
            SELECT id, title, author, description, price_cents, stock
            FROM books
            WHERE id IN (${placeholders})
            ORDER BY CASE id ${ordering} ELSE ${ids.length} END
        `).bind(
            ...ids,
            ...ids.flatMap((id, index) => [id, index])
        ).all<CandidateBook>();

        const books = result.results ?? [];

        if (books.length === 0) {
            return Response.json({
                recommendations: [],
                message: "No matching books found."
            });
        }

        const catalogue = books.map(
            ({ id, title, author, description }) => ({
                id,
                title,
                author,
                description
            })
        );

        const aiResult = await env.AI.run(RECOMMENDATION_MODEL, {
            messages: [
                {
                    role: "system",
                    content: "You are a bookstore recommendation assistant. Return only valid JSON. Recommend only supplied book IDs."
                },
                {
                    role: "user",
                    content: `Recommend books for this request: "${query}".
Use only this verified catalogue:
${JSON.stringify(catalogue)}
Return exactly this JSON structure:
{"recommendations":[{"id":1,"reason":"A concise explanation."}]}`
                }
            ],
            max_tokens: 700
        }) as { response?: unknown };

        if (aiResult.response == null) {
            throw new Error("Recommendation model returned no response.");
        }

        let responseText: string;

        if (typeof aiResult.response === "string") {
            responseText = aiResult.response;
        } else if (typeof aiResult.response === "object") {
            responseText = JSON.stringify(aiResult.response);
        } else {
            throw new Error(
                "Recommendation model returned an unsupported response format."
            );
        }

        const jsonMatch = responseText.match(/\{[\s\S]*\}/);

        if (!jsonMatch) {
            throw new Error("Recommendation model returned invalid JSON.");
        }

        const parsed = JSON.parse(jsonMatch[0]) as {
            recommendations?: Array<{
                id?: unknown;
                reason?: unknown;
            }>;
        };

        const verifiedBooks = new Map(
            books.map((book) => [book.id, book])
        );

        const seen = new Set<number>();

        const recommendations: Array<
            CandidateBook & { reason: string }
        > = [];

        for (const item of parsed.recommendations ?? []) {
            if (!Number.isSafeInteger(item.id)) {
                continue;
            }

            const id = item.id as number;
            const book = verifiedBooks.get(id);

            if (!book || seen.has(id)) {
                continue;
            }

            seen.add(id);

            recommendations.push({
                ...book,
                reason: typeof item.reason === "string"
                    ? item.reason.slice(0, 500)
                    : "This book matches your request."
            });
        }

        return Response.json({ recommendations });

    } catch (error) {
        console.error("Recommendations failed: - recommendations.ts:225", error);

        return Response.json(
            {
                error: {
                    code: "RECOMMENDATIONS_UNAVAILABLE",
                    message: "Recommendations are temporarily unavailable."
                }
            },
            { status: 503 }
        );
    }
}
