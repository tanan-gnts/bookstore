
import { generateEmbedding } from "./embeddings";

type BookForIndexing = {
    id: number;
    title: string;
    author: string;
    description: string;
    category: string;
};

export async function indexBook(
    env: Env,
    book: BookForIndexing
): Promise<void> {
    const text = [
        `Title: ${book.title}`,
        `Author: ${book.author}`,
        `Category: ${book.category}`,
        `Description: ${book.description}`
    ].join("\n");

    const values = await generateEmbedding(env, text);

    const result = await env.VECTORIZE.upsert([
        {
            id: String(book.id),
            values,
            metadata: {
                title: book.title,
                author: book.author,
                category: book.category
            }
        }
    ]);

    console.log("Vectorize upsert result: - vector-index.ts:37", result);
}

export async function indexAllBooks(env: Env): Promise<number> {
    const result = await env.bookstore.prepare(`
        SELECT
            b.id,
            b.title,
            b.author,
            b.description,
            c.name AS category
        FROM books b
        JOIN categories c ON c.id = b.category_id
        ORDER BY b.id
    `).all<BookForIndexing>();

    let indexed = 0;

    for (const book of result.results ?? []) {
        await indexBook(env, book);
        indexed++;
    }

    return indexed;
}
