import { useEffect, useRef, useState } from 'react';
import { strings, systemLang, type Lang } from './i18n';
import { useRates } from './rates';
import { useAppState } from './store';
import { activate } from './lib/active';
import Home from './Home';
import ListPage from './ListPage';
import Settings from './Settings';

type View = 'home' | 'list' | 'settings';

const viewFromHash = (): View =>
  location.hash === '#/list' ? 'list' : location.hash === '#/settings' ? 'settings' : 'home';

function useView() {
  const [view, setView] = useState<View>(viewFromHash);
  useEffect(() => {
    const on = () => setView(viewFromHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (v: View) => {
    location.hash = v === 'home' ? '' : `/${v}`;
  };
  return { view, go };
}

function useTheme(pref: 'auto' | 'light' | 'dark') {
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const theme = pref === 'auto' ? (mq.matches ? 'dark' : 'light') : pref;
      document.documentElement.dataset.theme = theme;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#262624' : '#F5F4EE');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [pref]);
}

export default function App() {
  const [state, setState] = useAppState();
  const rates = useRates();
  const { view, go } = useView();
  const lang: Lang = state.lang === 'auto' ? systemLang() : state.lang;
  const t = strings(lang);
  // Settings can be opened from home or from the list; go back to where it came from.
  const settingsFrom = useRef<'home' | 'list'>('list');
  const openSettings = (from: 'home' | 'list') => {
    settingsFrom.current = from;
    go('settings');
  };
  useTheme(state.theme);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  }, [lang]);

  const togglePin = (code: string) =>
    setState((s) => {
      const pinned = s.pinned.includes(code) ? s.pinned.filter((c) => c !== code) : [...s.pinned, code];
      const next = { ...s, pinned };
      if (pinned.includes(s.active) || !pinned[0]) return next;
      return activate(next, pinned[0], rates.status === 'ok' ? rates.data.rates : null);
    });

  if (view === 'list')
    return (
      <ListPage
        pinned={state.pinned}
        lang={lang}
        t={t}
        onToggle={togglePin}
        onBack={() => go('home')}
        onSettings={() => openSettings('list')}
      />
    );
  if (view === 'settings')
    return <Settings state={state} setState={setState} rates={rates} t={t} onBack={() => go(settingsFrom.current)} />;

  return (
    <Home
      state={state}
      setState={setState}
      rates={rates}
      lang={lang}
      t={t}
      onOpenList={() => go('list')}
      onOpenSettings={() => openSettings('home')}
      onUnpin={togglePin}
    />
  );
}
