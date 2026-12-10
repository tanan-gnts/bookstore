export function formatPrice(priceCents: number): string {
    const amountMNT = priceCents / 100;

    return `${new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 0
    }).format(amountMNT)} ₮`;
}
