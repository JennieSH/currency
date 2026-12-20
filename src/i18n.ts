import type { Currency } from './data/currencies';

export type Lang = 'zh' | 'en';

const STRINGS = {
  zh: {
    search: '搜尋貨幣或國家',
    pinned: '已釘選',
    popular: '熱門貨幣',
    noResults: '找不到符合的貨幣',
    settings: '設定',
    back: '返回',
    done: '完成',
    language: '語言',
    theme: '外觀',
    auto: '自動',
    light: '淺色',
    dark: '深色',
    rates: '匯率資料',
    updatedAt: '更新時間',
    source: '資料來源',
    midNote: '顯示的是市場中間價，非銀行牌告買賣價。',
    stale: (d: string) => `匯率更新於 ${d}，可能不是最新`,
    offline: (d: string) => `離線中，使用 ${d} 的匯率`,
    noRates: '無法載入匯率，請連上網路後再試',
    emptyTitle: '還沒有釘選的貨幣',
    addCurrencies: '選擇貨幣',
    unpin: '取消釘選',
    unpinTitle: (code: string, name: string) => `取消釘選 ${code} ${name}？`,
    unpinBody: '首頁將不再顯示這個貨幣。',
    cancel: '取消',
    closeInput: '收起鍵盤',
    manageCurrencies: '管理貨幣',
    updatedShort: (d: string) => `${d} 更新`,
    clear: '清除',
  },
  en: {
    search: 'Search',
    pinned: 'Pinned',
    popular: 'Popular',
    noResults: 'No matching currency',
    settings: 'Settings',
    back: 'Back',
    done: 'Done',
    language: 'Language',
    theme: 'Appearance',
    auto: 'Auto',
    light: 'Light',
    dark: 'Dark',
    rates: 'Exchange rates',
    updatedAt: 'Updated',
    source: 'Source',
    midNote: 'Mid-market rates, not bank buy/sell rates.',
    stale: (d: string) => `Rates from ${d} may be out of date`,
    offline: (d: string) => `Offline · using rates from ${d}`,
    noRates: 'Could not load rates. Connect to the internet and try again.',
    emptyTitle: 'No pinned currencies yet',
    addCurrencies: 'Choose currencies',
    unpin: 'Unpin',
    unpinTitle: (code: string, name: string) => `Unpin ${code} ${name}?`,
    unpinBody: 'It will no longer show on the home screen.',
    cancel: 'Cancel',
    closeInput: 'Hide keypad',
    manageCurrencies: 'Manage currencies',
    updatedShort: (d: string) => `Updated ${d}`,
    clear: 'Clear',
  },
};

export type Strings = (typeof STRINGS)['zh'];
export const strings = (lang: Lang): Strings => STRINGS[lang];

export const currencyName = (c: Currency, lang: Lang) => (lang === 'zh' ? c.nameZh : c.nameEn);

export function systemLang(): Lang {
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}
