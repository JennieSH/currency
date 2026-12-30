import { useEffect, useState } from 'react';
import { BY_CODE, DEFAULT_PINNED } from './data/currencies';
import type { Calc } from './lib/active';

export type ThemePref = 'auto' | 'light' | 'dark';
export type LangPref = 'auto' | 'zh' | 'en';

export type AppState = Calc & {
  pinned: string[];
  inputOpen: boolean;
  lang: LangPref;
  theme: ThemePref;
};

// Other projects on the same github.io domain share this storage, so names start with the project name.
const KEY = 'currency:state';

const DEFAULT: AppState = {
  pinned: DEFAULT_PINNED,
  active: 'TWD',
  expr: '1000',
  fresh: true,
  exact: null,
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
