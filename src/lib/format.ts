const twoDecimals = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const smallValue = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3 });

/**
 * Format an amount: thousands separators, at most 2 decimals, trailing zeros dropped.
 * Values that would round to 0 (e.g. 1 VND in USD) keep 3 significant digits instead.
 */
export function formatAmount(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return '—';
  if (n !== 0 && Math.abs(n) < 0.01) return smallValue.format(n);
  const s = twoDecimals.format(n);
  return s === '-0' ? '0' : s;
}

/** Add thousands separators to each number inside a raw expression, keeping what was typed. */
export function formatExpression(expr: string): string {
  return expr.replace(/\d+(\.\d*)?/g, (m) => {
    const [int, frac] = m.split('.');
    const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return frac === undefined ? grouped : `${grouped}.${frac}`;
  });
}

/** Format a Unix timestamp (seconds) as local "YYYY-MM-DD HH:mm". */
export function formatDateTime(unixSeconds: number): string {
  const d = new Date(unixSeconds * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
