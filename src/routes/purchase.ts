
type PurchaseInput = {
    customerId: number;
    bookId: number;
    quantity: number;
    requestKey: string;
};

type ReceiptRow = {
    id: number;
    customer_id: number;
    request_key: string;
    created_at: string;
    book_id: number;
    title: string;
    author: string;
    quantity: number;
    unit_price_cents: number;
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

async function getReceipt(
    env: Env,
    requestKey: string
): Promise<ReceiptRow | null> {
    return env.bookstore
        .prepare(`
            SELECT
                o.id,
                o.customer_id,
                o.request_key,
                o.created_at,
                oi.book_id,
                b.title,
                b.author,
                oi.quantity,
                oi.unit_price_cents
            FROM orders o
            JOIN order_items oi ON oi.order_id = o.id
            JOIN books b ON b.id = oi.book_id
            WHERE o.request_key = ?
        `)
        .bind(requestKey)
        .first<ReceiptRow>();
}

function formatReceipt(row: ReceiptRow) {
    return {
        orderId: row.id,
        customerId: row.customer_id,
        bookId: row.book_id,
        title: row.title,
        author: row.author,
        quantity: row.quantity,
        unitPriceCents: row.unit_price_cents,
        totalPriceCents: row.quantity * row.unit_price_cents,
        createdAt: row.created_at
    };
}

export async function handlePurchaseRequest(
    request: Request,
    env: Env
): Promise<Response> {
    // Local write guard
    if (env.WRITES_ENABLED !== "true") {
        return errorResponse(
            "WRITES_DISABLED",
            "Purchases are currently disabled.",
            403
        );
    }

    let input: PurchaseInput;

    try {
        input = await request.json() as PurchaseInput;
    } catch {
        return errorResponse(
            "INVALID_INPUT",
            "Request body must contain valid JSON.",
            400
        );
    }

    const { customerId, bookId, quantity, requestKey } = input;

    if (
        !Number.isSafeInteger(customerId) ||
        customerId <= 0 ||
        !Number.isSafeInteger(bookId) ||
        bookId <= 0 ||
        !Number.isSafeInteger(quantity) ||
        quantity <= 0 ||
        typeof requestKey !== "string" ||
        requestKey.trim() === "" ||
        requestKey.length > 128
    ) {
        return errorResponse(
            "INVALID_INPUT",
            "Valid customerId, bookId, positive quantity, and requestKey are required.",
            400
        );
    }

    const key = requestKey.trim();

    try {
        // Check for an existing idempotent request.
        const existing = await getReceipt(env, key);

        if (existing) {
            const samePayload =
                existing.customer_id === customerId &&
                existing.book_id === bookId &&
                existing.quantity === quantity;

            if (!samePayload) {
                return errorResponse(
                    "IDEMPOTENCY_CONFLICT",
                    "This request key was already used with different purchase details.",
                    409
                );
            }

            return json({
                message: "Purchase already completed.",
                receipt: formatReceipt(existing)
            });
        }

        // Validate customer and book before attempting a purchase.
        const [customer, book] = await Promise.all([
            env.bookstore
                .prepare("SELECT id FROM customers WHERE id = ?")
                .bind(customerId)
                .first(),

            env.bookstore
                .prepare("SELECT id, stock FROM books WHERE id = ?")
                .bind(bookId)
                .first<{ id: number; stock: number }>()
        ]);

        if (!customer) {
            return errorResponse(
                "INVALID_CUSTOMER",
                "Customer not found.",
                404
            );
        }

        if (!book) {
            return errorResponse(
                "BOOK_NOT_FOUND",
                "Book not found.",
                404
            );
        }

        if (book.stock < quantity) {
            return errorResponse(
                "INSUFFICIENT_STOCK",
                "There is not enough stock to complete this purchase.",
                409
            );
        }

        // Execute all purchase mutations atomically.
        await env.bookstore.batch([
            // 1. Deduct stock only when sufficient stock exists.
            env.bookstore
                .prepare(`
                    UPDATE books
                    SET stock = stock - ?
                    WHERE id = ?
                      AND stock >= ?
                      AND EXISTS (
                          SELECT 1 FROM customers WHERE id = ?
                      )
                `)
                .bind(quantity, bookId, quantity, customerId),

            // 2. Create the order only if stock deduction succeeded.
            env.bookstore
                .prepare(`
                    INSERT INTO orders (customer_id, request_key)
                    SELECT ?, ?
                    WHERE changes() = 1
                `)
                .bind(customerId, key),

            // 3. Create the order item using the database price.
            env.bookstore
                .prepare(`
                    INSERT INTO order_items (
                        order_id,
                        book_id,
                        quantity,
                        unit_price_cents
                    )
                    SELECT
                        o.id,
                        b.id,
                        ?,
                        b.price_cents
                    FROM orders o
                    JOIN books b ON b.id = ?
                    WHERE o.request_key = ?
                `)
                .bind(quantity, bookId, key),

            // 4. Create the transactional outbox event.
            env.bookstore
                .prepare(`
                    INSERT INTO order_events (order_id, event_type)
                    SELECT id, 'order.created'
                    FROM orders
                    WHERE request_key = ?
                `)
                .bind(key)
        ]);

        // Retrieve the committed receipt.
        const receipt = await getReceipt(env, key);

        if (!receipt) {
            return errorResponse(
                "INSUFFICIENT_STOCK",
                "Stock changed before the purchase could be completed. Please refresh and retry.",
                409
            );
        }

        return json(
            {
                message: "Purchase completed successfully.",
                receipt: formatReceipt(receipt)
            },
            201
        );

    } catch (error) {
        console.error("Purchase API error: - purchase.ts:255", error);

        // A concurrent request may have completed with the same key.
        const existing = await getReceipt(env, key).catch(() => null);

        if (existing) {
            const samePayload =
                existing.customer_id === customerId &&
                existing.book_id === bookId &&
                existing.quantity === quantity;

            if (!samePayload) {
                return errorResponse(
                    "IDEMPOTENCY_CONFLICT",
                    "This request key was already used with different purchase details.",
                    409
                );
            }

            return json({
                message: "Purchase already completed.",
                receipt: formatReceipt(existing)
            });
        }

        return errorResponse(
            "PURCHASE_FAILED",
            "The purchase could not be completed.",
            500
        );
    }
}
