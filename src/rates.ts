import { useEffect, useState } from 'react';
import type { Rates } from './lib/convert';

export type RatesFile = { base: string; updated: number; rates: Rates };
export type RatesState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ok'; data: RatesFile; offline: boolean };

const CACHE_KEY = 'currency:rates';
export const STALE_AFTER_SECONDS = 3 * 24 * 3600;

function cached(): RatesFile | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as RatesFile) : null;
  } catch {
    return null;
  }
}

/** Loads rates.json from this site; falls back to the last copy saved on the device. */
export function useRates(): RatesState {
  const [state, setState] = useState<RatesState>(() => {
    const c = cached();
    return c ? { status: 'ok', data: c, offline: false } : { status: 'loading' };
  });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}rates.json`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as RatesFile;
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
        if (alive) setState({ status: 'ok', data, offline: false });
      } catch {
        const c = cached();
        if (alive) setState(c ? { status: 'ok', data: c, offline: true } : { status: 'error' });
      }
    };
    load();
    // Refresh when the app comes back to the foreground (home-screen apps stay alive for days).
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return state;
}
