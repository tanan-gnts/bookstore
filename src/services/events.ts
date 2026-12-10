
export async function processOrderEvent(
    env: Env,
    eventId: number
): Promise<void> {
    if (!Number.isSafeInteger(eventId) || eventId <= 0) {
        throw new Error("Invalid event ID");
    }

    const event = await env.bookstore
        .prepare(`
            SELECT id
            FROM order_events
            WHERE id = ?
              AND event_type = 'order.created'
        `)
        .bind(eventId)
        .first<{ id: number }>();

    if (!event) {
        throw new Error(`Order event ${eventId} not found`);
    }

    const alreadyProcessed = await env.bookstore
        .prepare(`
            SELECT event_id
            FROM processed_events
            WHERE event_id = ?
        `)
        .bind(eventId)
        .first();

    if (alreadyProcessed) {
        return;
    }

    try {
        await env.bookstore.batch([
            env.bookstore
                .prepare(`
                    INSERT OR IGNORE INTO processed_events (event_id)
                    SELECT id
                    FROM order_events
                    WHERE id = ?
                      AND event_type = 'order.created'
                `)
                .bind(eventId),

            env.bookstore
                .prepare(`
                    INSERT INTO sales_daily (day, book_id, qty_sold)
                    SELECT
                        DATE(o.created_at),
                        oi.book_id,
                        oi.quantity
                    FROM order_events e
                    JOIN orders o ON o.id = e.order_id
                    JOIN order_items oi ON oi.order_id = o.id
                    WHERE e.id = ?
                      AND e.event_type = 'order.created'
                      AND changes() = 1
                    ON CONFLICT(day, book_id)
                    DO UPDATE SET
                        qty_sold = qty_sold + excluded.qty_sold
                `)
                .bind(eventId),

            env.bookstore
                .prepare(`
                    UPDATE order_events
                    SET processed_at = COALESCE(
                        processed_at,
                        CURRENT_TIMESTAMP
                    )
                    WHERE id = ?
                      AND event_type = 'order.created'
                      AND EXISTS (
                          SELECT 1
                          FROM processed_events
                          WHERE event_id = ?
                      )
                `)
                .bind(eventId, eventId)
        ]);
    } catch (error) {
        const existing = await env.bookstore
            .prepare(`
                SELECT event_id
                FROM processed_events
                WHERE event_id = ?
            `)
            .bind(eventId)
            .first();

        if (existing) {
            return;
        }

        throw error;
    }
}
