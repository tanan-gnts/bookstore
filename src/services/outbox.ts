export async function publishOrderEvent(
  env: Env,
  eventId: number
): Promise<void> {
  const event = await env.bookstore
    .prepare(`
      SELECT id
      FROM order_events
      WHERE id = ?
        AND event_type = 'order.created'
        AND published_at IS NULL
    `)
    .bind(eventId)
    .first();

  if (!event) return;

  await env.ORDER_EVENTS.send({ eventId });

  await env.bookstore
    .prepare(`
      UPDATE order_events
      SET published_at = CURRENT_TIMESTAMP
      WHERE id = ?
        AND published_at IS NULL
    `)
    .bind(eventId)
    .run();
}

export async function drainOutbox(env: Env): Promise<void> {
  const result = await env.bookstore
    .prepare(`
      SELECT id
      FROM order_events
      WHERE event_type = 'order.created'
        AND published_at IS NULL
      ORDER BY id
      LIMIT 50
    `)
    .all<{ id: number }>();

  for (const event of result.results ?? []) {
    try {
      await publishOrderEvent(env, event.id);
    } catch (error) {
      console.error("Outbox publication failed:", event.id, error);
    }
  }
}
