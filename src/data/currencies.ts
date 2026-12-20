import list from './currencies.json';

export type Currency = {
  code: string;
  flag: string;
  nameZh: string;
  nameEn: string;
  countriesZh: string[];
  countriesEn: string[];
};

export const CURRENCIES: Currency[] = list;
export const BY_CODE: Record<string, Currency> = Object.fromEntries(list.map((c) => [c.code, c]));

export const POPULAR = ['USD', 'EUR', 'GBP', 'CNY', 'JPY', 'HKD', 'KRW', 'THB', 'CAD', 'AUD', 'INR', 'TWD'];
export const DEFAULT_PINNED = ['TWD', 'JPY', 'CNY', 'USD'];

export const flagUrl = (c: Currency) => `${import.meta.env.BASE_URL}flags/${c.flag}.svg`;

/** Case-insensitive search over code, currency names and country names in both languages. */
export function matches(c: Currency, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [c.code, c.nameZh, c.nameEn, ...c.countriesZh, ...c.countriesEn].some((s) => s.toLowerCase().includes(q));
}
