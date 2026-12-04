export function formatPrice(price: number, currency: string): string {
  return `${currency} ${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

export function isInStock(availability?: string): boolean | undefined {
  if (!availability) return undefined;
  const a = availability.toLowerCase();
  if (/(out|unavailable|sold|no\b)/.test(a)) return false;
  if (/(in stock|available|yes)/.test(a)) return true;
  return undefined;
}

export const uid = () => Math.random().toString(36).slice(2, 10);
