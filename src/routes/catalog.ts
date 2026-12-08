
type BookRow = {
    id: number;
    title: string;
    author: string;
    description: string;
    price_cents: number;
    stock: number;
    category_id: number;
    category: string;
};

type CategoryRow = {
    id: number;
    name: string;
};

function json(data: unknown, status = 200): Response {
    return Response.json(data, { status });
}

function errorResponse(
    code: string,
    message: string,
    status: number
): Response {
    return json({ error: { code, message } }, status);
}

function escapeFts5Query(query: string): string {
    return `"${query.replace(/"/g, '""')}"`;
}

export async function handleCatalogRequest(
    request: Request,
    env: Env
): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    try {
        // GET /api/health
        if (path === "/api/health") {
            await env.bookstore.prepare("SELECT 1").first();

            return json({
                status: "ok",
                database: "connected"
            });
        }

        // GET /api/categories
        if (path === "/api/categories") {
            const result = await env.bookstore
                .prepare("SELECT id, name FROM categories ORDER BY id")
                .all<CategoryRow>();

            return json({ categories: result.results });
        }

        // GET /api/books/search?q=database
        // This route must be checked before /api/books/:id.
        if (path === "/api/books/search") {
            const query = url.searchParams.get("q");

            if (query === null || query.trim() === "") {
                return errorResponse(
                    "INVALID_INPUT",
                    "Search query is required.",
                    400
                );
            }

            if (query.length > 100) {
                return errorResponse(
                    "INVALID_INPUT",
                    "Search query must not exceed 100 characters.",
                    400
                );
            }

            const searchTerm = query.trim();
            const ftsQuery = escapeFts5Query(searchTerm);

            const result = await env.bookstore
                .prepare(`
                    SELECT
                        b.id,
                        b.title,
                        b.author,
                        b.description,
                        b.price_cents,
                        b.stock,
                        b.category_id,
                        c.name AS category
                    FROM books b
                    JOIN categories c ON c.id = b.category_id
                    WHERE instr(lower(b.title), lower(?)) > 0
                       OR instr(lower(b.author), lower(?)) > 0
                       OR b.id IN (
                           SELECT rowid
                           FROM books_fts
                           WHERE books_fts MATCH ?
                       )
                    ORDER BY b.id ASC
                    LIMIT 10
                `)
                .bind(searchTerm, searchTerm, ftsQuery)
                .all<BookRow>();

            return json({
                books: result.results.map((book) => ({
                    id: book.id,
                    title: book.title,
                    author: book.author,
                    priceCents: book.price_cents,
                    stock: book.stock,
                    category: book.category
                }))
            });
        }

        // GET /api/books
        if (path === "/api/books") {
            const result = await env.bookstore
                .prepare(`
                    SELECT
                        b.id,
                        b.title,
                        b.author,
                        b.description,
                        b.price_cents,
                        b.stock,
                        b.category_id,
                        c.name AS category
                    FROM books b
                    JOIN categories c ON c.id = b.category_id
                    ORDER BY b.id ASC
                `)
                .all<BookRow>();

            return json({
                books: result.results.map((book) => ({
                    id: book.id,
                    title: book.title,
                    author: book.author,
                    priceCents: book.price_cents,
                    stock: book.stock,
                    category: book.category
                }))
            });
        }

        // GET /api/books/:id
        const bookMatch = path.match(/^\/api\/books\/(\d+)$/);

        if (bookMatch) {
            const id = Number(bookMatch[1]);

            const book = await env.bookstore
                .prepare(`
                    SELECT
                        b.id,
                        b.title,
                        b.author,
                        b.description,
                        b.price_cents,
                        b.stock,
                        b.category_id,
                        c.name AS category
                    FROM books b
                    JOIN categories c ON c.id = b.category_id
                    WHERE b.id = ?
                `)
                .bind(id)
                .first<BookRow>();

            if (!book) {
                return errorResponse(
                    "NOT_FOUND",
                    "Book not found.",
                    404
                );
            }

            return json({
                book: {
                    id: book.id,
                    title: book.title,
                    author: book.author,
                    description: book.description,
                    priceCents: book.price_cents,
                    stock: book.stock,
                    category: book.category
                }
            });
        }

        return errorResponse(
            "NOT_FOUND",
            "API endpoint not found.",
            404
        );
    } catch (error) {
        console.error("Catalog API error: - catalog.ts:205", error);

        return errorResponse(
            "INTERNAL_ERROR",
            "An internal server error occurred.",
            500
        );
    }
}
