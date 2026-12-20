import { useEffect, useState } from 'react';
import { BY_CODE, DEFAULT_PINNED } from './data/currencies';

export type ThemePref = 'auto' | 'light' | 'dark';
export type LangPref = 'auto' | 'zh' | 'en';

export type AppState = {
  pinned: string[];
  /** Currency the expression is typed in. */
  active: string;
  /** Raw calculator expression, e.g. "1000+50". */
  expr: string;
  /** Next digit replaces expr instead of appending (after switching currency). */
  fresh: boolean;
  inputOpen: boolean;
  lang: LangPref;
  theme: ThemePref;
};

const KEY = 'fx-state';

const DEFAULT: AppState = {
  pinned: DEFAULT_PINNED,
  active: 'TWD',
  expr: '1000',
  fresh: true,
  inputOpen: true,
  lang: 'auto',
  theme: 'auto',
};

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    const s = { ...DEFAULT, ...JSON.parse(raw) } as AppState;
    s.pinned = s.pinned.filter((c) => BY_CODE[c]);
    if (!BY_CODE[s.active]) s.active = s.pinned[0] ?? 'TWD';
    return s;
  } catch {
    return DEFAULT;
  }
}

export function useAppState() {
  const [state, setState] = useState<AppState>(load);
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);
  return [state, setState] as const;
}
