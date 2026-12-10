
import { useState } from "react";
import { purchaseBook, ApiRequestError } from "../api";
import type { Book, OrderReceipt } from "../types";
import OrderEventStatus from "./OrderEventStatus";

interface PurchaseFormProps {
    book: Book;
    onPurchaseSuccess: () => void;
}

function createRequestKey(): string {
    return crypto.randomUUID();
}

export default function PurchaseForm({
    book,
    onPurchaseSuccess,
}: PurchaseFormProps) {
    const [quantity, setQuantity] = useState(1);
    const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
    const [successfulRequestKey, setSuccessfulRequestKey] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const storageKey = `bookstore-request-${book.id}`;

    function getRequestKey(): string {
        let key = sessionStorage.getItem(storageKey);

        if (!key) {
            key = createRequestKey();
            sessionStorage.setItem(storageKey, key);
        }

        return key;
    }

    async function handlePurchase() {
        setSubmitting(true);
        setError("");

        try {
            const requestKey = getRequestKey();

            const result = await purchaseBook({
                customerId: 1,
                bookId: book.id,
                quantity,
                requestKey,
            });

            setReceipt(result.receipt);
            setSuccessfulRequestKey(requestKey);

            // Prevent reuse for a future purchase.
            // The original key remains available in React state.
            sessionStorage.removeItem(storageKey);

            onPurchaseSuccess();
        } catch (err) {
            if (err instanceof ApiRequestError) {
                setError(err.message);

                if (err.code === "INSUFFICIENT_STOCK") {
                    onPurchaseSuccess();
                }
            } else {
                setError("An unexpected error occurred. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    }

    if (receipt) {
        return (
            <div className="purchase-receipt">
                <h3>Purchase successful!</h3>
                <p>Order #{receipt.orderId}</p>
                <p>{receipt.title}</p>
                <p>Quantity: {receipt.quantity}</p>
                <p>
                    Total: ${(receipt.totalPriceCents / 100).toFixed(2)}
                </p>
                <p>Thank you for your purchase.</p>

                <OrderEventStatus
                    orderId={receipt.orderId}
                    requestKey={successfulRequestKey}
                />
            </div>
        );
    }

    return (
        <div className="purchase-form">
            <label htmlFor="purchase-quantity">Quantity</label>

            <input
                id="purchase-quantity"
                type="number"
                min="1"
                max={book.stock}
                value={quantity}
                onChange={(event) =>
                    setQuantity(Math.max(1, Number(event.target.value)))
                }
                disabled={book.stock <= 0 || submitting}
            />

            <button
                onClick={handlePurchase}
                disabled={
                    book.stock <= 0 ||
                    submitting ||
                    quantity > book.stock
                }
            >
                {submitting
                    ? "Processing..."
                    : book.stock <= 0
                        ? "Out of stock"
                        : "Purchase"}
            </button>

            {error && <p className="purchase-error">{error}</p>}
        </div>
    );
}
