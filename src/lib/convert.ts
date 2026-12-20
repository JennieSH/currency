/** Rates relative to one base currency: 1 base = rates[code] units of code. */
export type Rates = Record<string, number>;

/** Convert an amount between two currencies using base-relative rates. */
export function convert(amount: number, from: string, to: string, rates: Rates): number | null {
  if (from === to) return amount;
  const f = rates[from];
  const t = rates[to];
  if (!f || !t) return null;
  return (amount / f) * t;
}
