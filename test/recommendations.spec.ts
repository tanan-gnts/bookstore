
import { describe, it, expect, vi } from "vitest";
import { handleRecommendations } from "../src/routes/recommendations";

const catalogue = [
    {
        id: 1,
        title: "Introduction to AI",
        author: "Author One",
        description: "An introduction to artificial intelligence.",
        price_cents: 2500,
        stock: 10,
    },
    {
        id: 2,
        title: "Machine Learning",
        author: "Author Two",
        description: "Fundamentals of machine learning.",
        price_cents: 3500,
        stock: 5,
    },
];

function createEnv(options?: {
    aiResponse?: string;
    vectorIds?: string[];
    databaseBooks?: typeof catalogue;
}) {
    const limit = vi.fn().mockResolvedValue({ success: true });

    const query = vi.fn().mockResolvedValue({
        matches: (options?.vectorIds ?? ["1", "2"]).map((id) => ({ id })),
    });

    const all = vi.fn().mockResolvedValue({
        results: options?.databaseBooks ?? catalogue,
    });

    const bind = vi.fn().mockReturnValue({ all });
    const prepare = vi.fn().mockReturnValue({ bind });

    const run = vi.fn().mockImplementation(
        (_model: string, input: { text?: string[] }) => {
            if (input.text) {
                return Promise.resolve({
                    data: [Array(384).fill(0.1)],
                });
            }

            return Promise.resolve({
                response: options?.aiResponse ??
                    '{"recommendations":[{"id":1,"reason":"Matches your interest."}]}',
            });
        }
    );

    const env = {
        RECOMMENDATION_LIMITER: { limit },
        VECTORIZE: { query },
        bookstore: { prepare },
        AI: { run },
    } as unknown as Env;

    return { env, limit, query, prepare, bind, all, run };
}

function createRequest() {
    return new Request(
        "https://example.com/api/recommendations",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "CF-Connecting-IP": "192.0.2.1",
            },
            body: JSON.stringify({
                query: "Books about artificial intelligence",
            }),
        }
    );
}

describe("Recommendation rate limiting", () => {
    it("returns 429 before invoking AI or Vectorize", async () => {
        const { env, limit, run, query } = createEnv();

        vi.mocked(env.RECOMMENDATION_LIMITER.limit)
            .mockResolvedValue({ success: false });

        const response = await handleRecommendations(createRequest(), env);

        const data = await response.json() as {
            error: { code: string };
        };

        expect(response.status).toBe(429);
        expect(response.headers.get("Retry-After")).toBe("60");
        expect(data.error.code).toBe("RATE_LIMIT_EXCEEDED");

        expect(limit).toHaveBeenCalledWith({ key: "192.0.2.1" });
        expect(run).not.toHaveBeenCalled();
        expect(query).not.toHaveBeenCalled();
    });
});

describe("RAG recommendation integrity", () => {
    it("returns only unique book IDs verified against D1", async () => {
        const { env, run } = createEnv({
            aiResponse: JSON.stringify({
                recommendations: [
                    { id: 1, reason: "Relevant book." },
                    { id: 999, reason: "Unknown book." },
                    { id: 1, reason: "Duplicate book." },
                    { id: 2, reason: "Another relevant book." },
                ],
            }),
        });

        const response = await handleRecommendations(createRequest(), env);

        const data = await response.json() as {
            recommendations: Array<{
                id: number;
                title: string;
                price_cents: number;
                stock: number;
                reason: string;
            }>;
        };

        expect(response.status).toBe(200);
        expect(data.recommendations).toHaveLength(2);
        expect(data.recommendations.map((book) => book.id)).toEqual([1, 2]);

        expect(data.recommendations[0]).toMatchObject({
            id: 1,
            title: "Introduction to AI",
            price_cents: 2500,
            stock: 10,
            reason: "Relevant book.",
        });

        expect(run).toHaveBeenCalledTimes(2);
    });

    it("returns no recommendations when D1 has no matching books", async () => {
        const { env, run } = createEnv({ databaseBooks: [] });

        const response = await handleRecommendations(createRequest(), env);

        const data = await response.json() as {
            recommendations: unknown[];
        };

        expect(response.status).toBe(200);
        expect(data.recommendations).toEqual([]);
        expect(run).toHaveBeenCalledTimes(1);
        expect(run.mock.calls[0][0])
            .toBe("@cf/baai/bge-small-en-v1.5");
    });

    it("returns 503 when the AI response is malformed", async () => {
        const { env } = createEnv({ aiResponse: "{invalid-json}" });

        const response = await handleRecommendations(createRequest(), env);

        const data = await response.json() as {
            error: { code: string };
        };

        expect(response.status).toBe(503);
        expect(data.error.code).toBe("RECOMMENDATIONS_UNAVAILABLE");
    });

    it("ignores malformed Vectorize IDs", async () => {
        const { env, run, prepare } = createEnv({
            vectorIds: ["1", "invalid", "1.5", "-2"],
        });

        const response = await handleRecommendations(createRequest(), env);

        const data = await response.json() as {
            recommendations: Array<{ id: number }>;
        };

        expect(response.status).toBe(200);
        expect(prepare).toHaveBeenCalledTimes(1);
        expect(data.recommendations.map((book) => book.id)).toEqual([1]);
        expect(run).toHaveBeenCalledTimes(2);
    });
});
