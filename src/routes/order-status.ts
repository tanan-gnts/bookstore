
function notFound(): Response {
    return Response.json(
        {
            error: {
                code: "ORDER_NOT_FOUND",
                message: "Order not found."
            }
        },
        {
            status: 404,
            headers: {
                "Cache-Control": "no-store"
            }
        }
    );
}

export async function handleOrderStatusRequest(
    request: Request,
    env: Env,
    orderId: number
): Promise<Response> {
    const requestKey = request.headers.get("X-Request-Key");

    // Missing key and inaccessible order return identical responses.
    if (!requestKey || requestKey.trim() === "") {
        return notFound();
    }

    try {
        const event = await env.bookstore
            .prepare(`
                SELECT e.processed_at
                FROM orders o
                JOIN order_events e
                    ON e.order_id = o.id
                WHERE o.id = ?
                  AND o.request_key = ?
                  AND e.event_type = 'order.created'
            `)
            .bind(orderId, requestKey)
            .first<{ processed_at: string | null }>();

        if (!event) {
            return notFound();
        }

        return Response.json(
            {
                status: event.processed_at
                    ? "processed"
                    : "pending"
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "no-store"
                }
            }
        );
    } catch (error) {
        console.error("Order status API error: - order-status.ts:63", error);

        return Response.json(
            {
                error: {
                    code: "INTERNAL_ERROR",
                    message: "An internal server error occurred."
                }
            },
            {
                status: 500,
                headers: {
                    "Cache-Control": "no-store"
                }
            }
        );
    }
}
