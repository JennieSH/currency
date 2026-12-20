// Fetches today's rates from open.er-api.com and writes public/rates.json.
// Run daily by .github/workflows/update-rates.yml. Exits non-zero (leaving the
// old file in place) if the API answer looks wrong.
import { readFileSync, writeFileSync } from 'node:fs';

const currencies = JSON.parse(readFileSync('src/data/currencies.json', 'utf8')).map((c) => c.code);

const res = await fetch('https://open.er-api.com/v6/latest/USD');
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const data = await res.json();
if (data.result !== 'success' || data.base_code !== 'USD') throw new Error(`Bad response: ${data.result}`);

const rates = {};
const missing = [];
for (const code of currencies) {
  const r = data.rates[code];
  if (typeof r === 'number' && r > 0) rates[code] = r;
  else missing.push(code);
}
if (missing.length > 10) throw new Error(`Too many currencies missing: ${missing.join(' ')}`);
if (missing.length) console.warn('Missing:', missing.join(' '));

const out = { base: 'USD', updated: data.time_last_update_unix, rates };
writeFileSync('public/rates.json', JSON.stringify(out) + '\n');
console.log(`Wrote ${Object.keys(rates).length} rates, updated ${data.time_last_update_utc}`);
