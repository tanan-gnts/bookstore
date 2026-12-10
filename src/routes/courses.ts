function json(data: unknown, status = 200): Response {
    return Response.json(data, { status });
}

function errorResponse(code: string, message: string, status: number): Response {
    return json({ error: { code, message } }, status);
}

type CourseRow = {
    id: number;
    code: string;
    name: string;
};

type CourseBookRow = {
    id: number;
    title: string;
    author: string;
    price_cents: number;
    stock: number;
    category: string;
};

export async function handleCourseRequest(
    request: Request,
    env: Env
): Promise<Response> {
    const path = new URL(request.url).pathname;

    try {
        if (path === "/api/courses") {
            const result = await env.bookstore
                .prepare("SELECT id, code, name FROM courses ORDER BY code")
                .all<CourseRow>();

            return json({ courses: result.results });
        }

        const match = path.match(/^\/api\/courses\/(\d+)\/books$/);

        if (match) {
            const courseId = Number(match[1]);

            const course = await env.bookstore
                .prepare("SELECT id FROM courses WHERE id = ?")
                .bind(courseId)
                .first<{ id: number }>();

            if (!course) {
                return errorResponse("NOT_FOUND", "Course not found.", 404);
            }

            const result = await env.bookstore
                .prepare(`
                    SELECT
                        b.id,
                        b.title,
                        b.author,
                        b.price_cents,
                        b.stock,
                        c.name AS category
                    FROM course_books cb
                    JOIN books b ON b.id = cb.book_id
                    JOIN categories c ON c.id = b.category_id
                    WHERE cb.course_id = ?
                    ORDER BY b.title
                `)
                .bind(courseId)
                .all<CourseBookRow>();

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

        return errorResponse("NOT_FOUND", "Course endpoint not found.", 404);
    } catch (error) {
        console.error("Course API error: - courses.ts:85", error);
        return errorResponse("INTERNAL_ERROR", "An internal server error occurred.", 500);
    }
}
