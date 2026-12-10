
import { useState } from "react";
import { getOrderStatus } from "../api";

interface OrderEventStatusProps {
    orderId: number;
    requestKey: string;
}

type OrderStatus =
    | "unknown"
    | "pending"
    | "processed"
    | "unavailable";

export default function OrderEventStatus({
    orderId,
    requestKey,
}: OrderEventStatusProps) {
    const [status, setStatus] = useState<OrderStatus>("unknown");
    const [busy, setBusy] = useState(false);

    async function refreshStatus() {
        setBusy(true);

        try {
            const result = await getOrderStatus(
                orderId,
                requestKey
            );

            setStatus(result.status);
        } catch {
            setStatus("unavailable");
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="order-event-status">
            <h3>Order #{orderId}</h3>

            <p role="status">
                {busy
                    ? "Checking status..."
                    : status === "unknown"
                        ? "Status not checked yet."
                        : status === "pending"
                            ? "Processing status: Pending"
                            : status === "processed"
                                ? "Processing status: Processed"
                                : "Order status is currently unavailable."}
            </p>

            <button
                type="button"
                onClick={refreshStatus}
                disabled={busy}
            >
                {busy ? "Checking..." : "Refresh Order Status"}
            </button>
        </section>
    );
}
