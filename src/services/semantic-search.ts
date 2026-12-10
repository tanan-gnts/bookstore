
import { generateEmbedding } from "./embeddings";

type SemanticBookRow = {
    id: number;
    title: string;
    author: string;
    price_cents: number;
    stock: number;
    category: string;
};

type VectorMatch = {
    id: string;
    score?: number;
};

export async function semanticSearch(
    env: Env,
    query: string
): Promise<{
    books: Array<{
        id: number;
        title: string;
        author: string;
        priceCents: number;
        stock: number;
        category: string;
        score: number | null;
    }>;
}> {
    const normalizedQuery = query.trim();

    if (!normalizedQuery || normalizedQuery.length > 200) {
        throw new Error("INVALID_QUERY");
    }

    const embedding = await generateEmbedding(env, normalizedQuery);

    const vectorResult = await env.VECTORIZE.query(embedding, {
        topK: 10,
        returnMetadata: "none"
    });

    const matches = (vectorResult.matches ?? []) as VectorMatch[];

    const rankedIds: number[] = [];
    const scores = new Map<number, number>();

    for (const match of matches) {
        const id = Number(match.id);

        if (
            Number.isSafeInteger(id) &&
            id > 0 &&
            !scores.has(id)
        ) {
            rankedIds.push(id);
            scores.set(id, match.score ?? 0);
        }
    }

    if (rankedIds.length === 0) {
        return { books: [] };
    }

    const placeholders = rankedIds.map(() => "?").join(", ");

    const result = await env.bookstore
        .prepare(`
            SELECT
                b.id,
                b.title,
                b.author,
                b.price_cents,
                b.stock,
                c.name AS category
            FROM books b
            JOIN categories c ON c.id = b.category_id
            WHERE b.id IN (${placeholders})
        `)
        .bind(...rankedIds)
        .all<SemanticBookRow>();

    const booksById = new Map(
        result.results.map((book) => [book.id, book])
    );

    return {
        books: rankedIds
            .map((id) => {
                const book = booksById.get(id);

                if (!book) {
                    return null;
                }

                return {
                    id: book.id,
                    title: book.title,
                    author: book.author,
                    priceCents: book.price_cents,
                    stock: book.stock,
                    category: book.category,
                    score: scores.get(id) ?? null
                };
            })
            .filter((book) => book !== null)
    };
}
