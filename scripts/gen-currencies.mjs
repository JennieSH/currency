// Generates src/data/currencies.json and copies the needed flags into public/flags.
// Run with: node scripts/gen-currencies.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';

// currency -> countries using it (ISO 3166-1 alpha-2). The first one supplies the flag
// unless FLAG_OVERRIDE says otherwise.
const COUNTRIES = {
  AED: ['AE'], AFN: ['AF'], ALL: ['AL'], AMD: ['AM'], AOA: ['AO'], ARS: ['AR'],
  AUD: ['AU', 'KI', 'NR', 'TV'], AWG: ['AW'], AZN: ['AZ'], BAM: ['BA'], BBD: ['BB'],
  BDT: ['BD'], BGN: ['BG'], BHD: ['BH'], BIF: ['BI'], BMD: ['BM'], BND: ['BN'],
  BOB: ['BO'], BRL: ['BR'], BSD: ['BS'], BTN: ['BT'], BWP: ['BW'], BYN: ['BY'],
  BZD: ['BZ'], CAD: ['CA'], CDF: ['CD'], CHF: ['CH', 'LI'], CLP: ['CL'], CNY: ['CN'],
  COP: ['CO'], CRC: ['CR'], CUP: ['CU'], CVE: ['CV'], CZK: ['CZ'], DJF: ['DJ'],
  DKK: ['DK', 'FO', 'GL'], DOP: ['DO'], DZD: ['DZ'], EGP: ['EG'], ERN: ['ER'], ETB: ['ET'],
  EUR: ['AT', 'BE', 'HR', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE', 'IT', 'LV', 'LT', 'LU',
    'MT', 'NL', 'PT', 'SK', 'SI', 'ES', 'AD', 'MC', 'SM', 'VA', 'ME', 'XK'],
  FJD: ['FJ'], FKP: ['FK'], GBP: ['GB', 'GG', 'JE', 'IM'], GEL: ['GE'], GHS: ['GH'],
  GIP: ['GI'], GMD: ['GM'], GNF: ['GN'], GTQ: ['GT'], GYD: ['GY'], HKD: ['HK'],
  HNL: ['HN'], HTG: ['HT'], HUF: ['HU'], IDR: ['ID'], ILS: ['IL', 'PS'], INR: ['IN'],
  IQD: ['IQ'], IRR: ['IR'], ISK: ['IS'], JMD: ['JM'], JOD: ['JO'], JPY: ['JP'],
  KES: ['KE'], KGS: ['KG'], KHR: ['KH'], KMF: ['KM'], KRW: ['KR'], KWD: ['KW'],
  KYD: ['KY'], KZT: ['KZ'], LAK: ['LA'], LBP: ['LB'], LKR: ['LK'], LRD: ['LR'],
  LSL: ['LS'], LYD: ['LY'], MAD: ['MA', 'EH'], MDL: ['MD'], MGA: ['MG'], MKD: ['MK'],
  MMK: ['MM'], MNT: ['MN'], MOP: ['MO'], MRU: ['MR'], MUR: ['MU'], MVR: ['MV'],
  MWK: ['MW'], MXN: ['MX'], MYR: ['MY'], MZN: ['MZ'], NAD: ['NA'], NGN: ['NG'],
  NIO: ['NI'], NOK: ['NO', 'SJ', 'BV'], NPR: ['NP'], NZD: ['NZ', 'CK', 'NU', 'PN', 'TK'],
  OMR: ['OM'], PAB: ['PA'], PEN: ['PE'], PGK: ['PG'], PHP: ['PH'], PKR: ['PK'],
  PLN: ['PL'], PYG: ['PY'], QAR: ['QA'], RON: ['RO'], RSD: ['RS'], RUB: ['RU'],
  RWF: ['RW'], SAR: ['SA'], SBD: ['SB'], SCR: ['SC'], SDG: ['SD'], SEK: ['SE'],
  SGD: ['SG'], SHP: ['SH'], SLE: ['SL'], SOS: ['SO'], SRD: ['SR'], SSP: ['SS'],
  STN: ['ST'], SYP: ['SY'], SZL: ['SZ'], THB: ['TH'], TJS: ['TJ'], TMT: ['TM'],
  TND: ['TN'], TOP: ['TO'], TRY: ['TR'], TTD: ['TT'], TWD: ['TW'], TZS: ['TZ'],
  UAH: ['UA'], UGX: ['UG'], USD: ['US', 'EC', 'SV', 'PR', 'TL', 'PW', 'FM', 'MH', 'VG',
    'TC', 'BQ', 'GU', 'AS', 'MP', 'VI'], UYU: ['UY'], UZS: ['UZ'], VES: ['VE'],
  VND: ['VN'], VUV: ['VU'], WST: ['WS'],
  XAF: ['CM', 'CF', 'TD', 'CG', 'GQ', 'GA'],
  XCD: ['AG', 'DM', 'GD', 'KN', 'LC', 'VC', 'AI', 'MS'],
  XCG: ['CW', 'SX'],
  XOF: ['SN', 'BJ', 'BF', 'CI', 'GW', 'ML', 'NE', 'TG'],
  XPF: ['PF', 'NC', 'WF'], YER: ['YE'], ZAR: ['ZA'], ZMW: ['ZM'], ZWG: ['ZW'],
};

const FLAG_OVERRIDE = { EUR: 'european_union' };

// Names where Intl is missing or awkward.
const NAME_OVERRIDE = {
  XCG: { zh: '加勒比盾', en: 'Caribbean Guilder' },
  ZWG: { zh: '辛巴威金', en: 'Zimbabwe Gold' },
  XAF: { zh: '中非法郎', en: 'Central African CFA Franc' },
  XOF: { zh: '西非法郎', en: 'West African CFA Franc' },
  XPF: { zh: '太平洋法郎', en: 'CFP Franc' },
  XCD: { zh: '東加勒比元', en: 'East Caribbean Dollar' },
  BAM: { zh: '波赫可兌換馬克', en: 'Bosnia-Herzegovina Convertible Mark' },
  STN: { zh: '聖多美普林西比多布拉', en: 'São Tomé & Príncipe Dobra' },
  HKD: { zh: '港幣', en: 'Hong Kong Dollar' },
};

const zhCur = new Intl.DisplayNames(['zh-Hant-TW'], { type: 'currency' });
const enCur = new Intl.DisplayNames(['en'], { type: 'currency' });
const zhReg = new Intl.DisplayNames(['zh-Hant-TW'], { type: 'region' });
const enReg = new Intl.DisplayNames(['en'], { type: 'region' });

const flagsSrc = 'node_modules/circle-flags/flags';
rmSync('public/flags', { recursive: true, force: true });
mkdirSync('public/flags', { recursive: true });
mkdirSync('src/data', { recursive: true });

const out = Object.entries(COUNTRIES)
  .map(([code, countries]) => {
    const flag = FLAG_OVERRIDE[code] ?? countries[0].toLowerCase();
    copyFileSync(`${flagsSrc}/${flag}.svg`, `public/flags/${flag}.svg`);
    return {
      code,
      flag,
      nameZh: NAME_OVERRIDE[code]?.zh ?? zhCur.of(code),
      nameEn: NAME_OVERRIDE[code]?.en ?? enCur.of(code),
      countriesZh: countries.map((c) => zhReg.of(c)),
      countriesEn: countries.map((c) => enReg.of(c)),
    };
  })
  .sort((a, b) => a.code.localeCompare(b.code));

for (const c of out) if (c.nameZh === c.code || c.nameEn === c.code) throw new Error(`Missing name: ${c.code}`);

writeFileSync('src/data/currencies.json', JSON.stringify(out, null, 1) + '\n');
console.log(`${out.length} currencies, flags copied:`, readFileSync ? 'ok' : '');
