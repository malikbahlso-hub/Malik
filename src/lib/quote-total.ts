type QuoteItemLike = { quantity: { toString(): string }; unitPrice: { toString(): string } };

export function calculateQuoteTotal(items: QuoteItemLike[]): number {
  return items.reduce(
    (sum, item) => sum + Number(item.quantity.toString()) * Number(item.unitPrice.toString()),
    0,
  );
}
