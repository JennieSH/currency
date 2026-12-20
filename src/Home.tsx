import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { BY_CODE, flagUrl } from './data/currencies';
import { currencyName, type Lang, type Strings } from './i18n';
import { convert } from './lib/convert';
import { evaluate, hasOperator, pressKey, type Key } from './lib/expr';
import { formatAmount, formatDateTime, formatExpression } from './lib/format';
import { STALE_AFTER_SECONDS, type RatesState } from './rates';
import type { AppState } from './store';
import { IconChevronDown, IconGear, IconPlus } from './icons';

type Props = {
  state: AppState;
  setState: Dispatch<SetStateAction<AppState>>;
  rates: RatesState;
  lang: Lang;
  t: Strings;
  onOpenList: () => void;
  onOpenSettings: () => void;
  onUnpin: (code: string) => void;
};

const DESKTOP_QUERY = '(min-width: 900px)';

/** True on desktop-width screens, where the keypad is always shown. */
function useIsDesktop(): boolean {
  const [match, setMatch] = useState(() => matchMedia(DESKTOP_QUERY).matches);
  useEffect(() => {
    const mq = matchMedia(DESKTOP_QUERY);
    const on = () => setMatch(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return match;
}

const LONG_PRESS_MS = 400;
const MOVE_SLOP = 8;
const SWIPE_OPEN = 88;

/** Turn a converted value into an expression the user can keep typing on. */
function valueToExpr(v: number | null): string {
  if (v === null || !Number.isFinite(v)) return '';
  const s = String(Math.abs(v) < 0.01 && v !== 0 ? Number(v.toPrecision(3)) : Math.round(v * 100) / 100);
  return /e/i.test(s) || s.startsWith('-') ? '' : s;
}

function fontSizeFor(text: string): number {
  const len = text.length;
  return len <= 10 ? 34 : Math.max(16, Math.floor((34 * 10) / len));
}

export default function Home({ state, setState, rates, lang, t, onOpenList, onOpenSettings, onUnpin }: Props) {
  const { pinned, active, expr, fresh } = state;
  const isDesktop = useIsDesktop();
  const inputOpen = state.inputOpen || isDesktop;
  const amount = evaluate(expr);

  // When the keypad opens or another card becomes active, make sure that card
  // is visible above the keypad instead of hidden behind it.
  const showKeypad = inputOpen && pinned.length > 0;
  useEffect(() => {
    if (!showKeypad) return;
    const frame = requestAnimationFrame(() => {
      document
        .querySelector(`.card-row[data-code="${active}"]`)
        ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(frame);
  }, [active, showKeypad]);  const rateTable = rates.status === 'ok' ? rates.data.rates : null;

  const valueOf = (code: string) => {
    if (code === active) return amount;
    if (amount === null || !rateTable) return null;
    return convert(amount, active, code, rateTable);
  };

  const selectCard = (code: string) => {
    setState((s) => {
      if (code === s.active) return { ...s, inputOpen: true };
      return { ...s, active: code, expr: valueToExpr(valueOf(code)), fresh: true, inputOpen: true };
    });
  };

  const press = (key: Key | 'C') =>
    setState((s) => {
      if (key === 'C') return { ...s, expr: '', fresh: false };
      const isOp = ['+', '−', '×', '÷'].includes(key);
      const start = s.fresh && !isOp ? '' : s.expr;
      return { ...s, expr: pressKey(start, key), fresh: false };
    });

  const reorder = (from: number, to: number) =>
    setState((s) => {
      const p = [...s.pinned];
      const [moved] = p.splice(from, 1);
      p.splice(to, 0, moved);
      return { ...s, pinned: p };
    });

  return (
    <div className="home">
      <div className="home-main">
        <header className="home-bar">
          <span className="updated">
            {rates.status === 'ok' ? t.updatedShort(formatDateTime(rates.data.updated)) : ''}
          </span>
          <span className="home-tools">
            <button className="tool" onClick={onOpenList} aria-label={t.manageCurrencies}><IconPlus /></button>
            <button className="tool" onClick={onOpenSettings} aria-label={t.settings}><IconGear /></button>
          </span>
        </header>
        <main className="cards-scroll">
          <RatesBanner rates={rates} t={t} />
          {pinned.length === 0 ? (
            <div className="empty">
              <p>{t.emptyTitle}</p>
              <button className="pill" onClick={onOpenList}>{t.addCurrencies}</button>
            </div>
          ) : (
            <CardList
              codes={pinned}
              onTap={selectCard}
              onReorder={reorder}
              onUnpin={onUnpin}
              unpinLabel={t.unpin}
              render={(code) => {
                const c = BY_CODE[code];
                const isActive = code === active && inputOpen;
                const showExpr = code === active && hasOperator(expr);
                const main = code === active
                  ? expr === '' ? '0' : fresh && !hasOperator(expr) ? formatAmount(amount) : formatExpression(expr)
                  : formatAmount(valueOf(code));
                return (
                  <div className={`card${isActive ? ' active' : ''}`}>
                    <img className="flag" src={flagUrl(c)} alt="" draggable={false} />
                    <span className="code">{c.code}</span>
                    <span className="value">
                      <span className="amount" style={{ fontSize: fontSizeFor(main) }}>{main}</span>
                      <span className="sub">{showExpr ? `= ${formatAmount(amount)}` : currencyName(c, lang)}</span>
                    </span>
                  </div>
                );
              }}
            />
          )}
          <p className="attribution">
            <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">Rates by ExchangeRate-API</a>
          </p>
        </main>
      </div>

      {showKeypad && (
        <Keypad
          onKey={press}
          onClose={isDesktop ? undefined : () => setState((s) => ({ ...s, inputOpen: false }))}
          t={t}
        />
      )}
    </div>
  );
}

function RatesBanner({ rates, t }: { rates: RatesState; t: Strings }) {
  if (rates.status === 'loading') return null;
  if (rates.status === 'error') return <div className="banner">{t.noRates}</div>;
  const { updated } = rates.data;
  const date = formatDateTime(updated);
  if (rates.offline) return <div className="banner">{t.offline(date)}</div>;
  if (Date.now() / 1000 - updated > STALE_AFTER_SECONDS) return <div className="banner">{t.stale(date)}</div>;
  return null;
}

const KEYS: (Key | 'C')[] = ['7', '8', '9', '×', '4', '5', '6', '÷', '1', '2', '3', '−', '0', '.', 'C', '+'];

/** Keypad. onClose is left out on desktop, where the keypad always stays open. */
function Keypad({ onKey, onClose, t }: { onKey: (k: Key | 'C') => void; onClose?: () => void; t: Strings }) {
  return (
    <section className="keypad">
      {onClose && (
        <div className="keypad-bar">
          <button className="tool" onClick={onClose} aria-label={t.closeInput}><IconChevronDown /></button>
        </div>
      )}
      <div className="keys">
        {KEYS.map((k) => (
          <button
            key={k}
            className={`key${['+', '−', '×', '÷'].includes(k) ? ' op' : ''}`}
            aria-label={k === 'C' ? t.clear : k}
            onClick={() => onKey(k)}
          >
            {k}
          </button>
        ))}
      </div>
    </section>
  );
}

type Gesture = {
  code: string;
  index: number;
  pointerId: number;
  startX: number;
  startY: number;
  mode: 'pending' | 'drag' | 'swipe' | 'scroll';
  timer: number;
  swipeBase: number;
};

/**
 * Pinned cards with gestures: tap to select, long-press + drag to reorder,
 * swipe left to reveal "unpin".
 */
function CardList({
  codes,
  render,
  onTap,
  onReorder,
  onUnpin,
  unpinLabel,
}: {
  codes: string[];
  render: (code: string) => React.ReactNode;
  onTap: (code: string) => void;
  onReorder: (from: number, to: number) => void;
  onUnpin: (code: string) => void;
  unpinLabel: string;
}) {
  const g = useRef<Gesture | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ code: string; dy: number } | null>(null);
  const [swipe, setSwipe] = useState<{ code: string; x: number; settled: boolean } | null>(null);

  // While dragging, stop the page from scrolling (needs a non-passive listener on iOS).
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const block = (e: TouchEvent) => {
      if (g.current?.mode === 'drag') e.preventDefault();
    };
    el.addEventListener('touchmove', block, { passive: false });
    return () => el.removeEventListener('touchmove', block);
  }, []);

  const end = () => {
    if (g.current) clearTimeout(g.current.timer);
    g.current = null;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>, code: string, index: number) => {
    if (e.button !== 0) return;
    const target = e.currentTarget;
    const pointerId = e.pointerId;
    const swipeBase = swipe?.code === code && swipe.settled ? -SWIPE_OPEN : 0;
    const timer = window.setTimeout(() => {
      if (g.current?.mode !== 'pending') return;
      g.current.mode = 'drag';
      try { target.setPointerCapture(pointerId); } catch { /* pointer already gone */ }
      setSwipe(null);
      setDrag({ code, dy: 0 });
      navigator.vibrate?.(10);
    }, LONG_PRESS_MS);
    g.current = { code, index, pointerId, startX: e.clientX, startY: e.clientY, mode: 'pending', timer, swipeBase };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = g.current;
    if (!s || e.pointerId !== s.pointerId) return;
    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;

    if (s.mode === 'pending') {
      if (Math.abs(dx) > MOVE_SLOP && Math.abs(dx) > Math.abs(dy)) {
        s.mode = 'swipe';
        clearTimeout(s.timer);
        try { e.currentTarget.setPointerCapture(s.pointerId); } catch { /* ignore */ }
        if (swipe && swipe.code !== s.code) setSwipe(null);
      } else if (Math.abs(dy) > MOVE_SLOP) {
        s.mode = 'scroll';
        clearTimeout(s.timer);
      }
    }

    if (s.mode === 'swipe') {
      const x = Math.max(-SWIPE_OPEN - 24, Math.min(0, s.swipeBase + dx));
      setSwipe({ code: s.code, x, settled: false });
    } else if (s.mode === 'drag') {
      const row = e.currentTarget;
      const step = row.offsetHeight + parseFloat(getComputedStyle(listRef.current!).rowGap || '0');
      let offset = dy;
      if (offset > step / 2 && s.index < codes.length - 1) {
        onReorder(s.index, s.index + 1);
        s.index += 1;
        s.startY += step;
        offset -= step;
      } else if (offset < -step / 2 && s.index > 0) {
        onReorder(s.index, s.index - 1);
        s.index -= 1;
        s.startY -= step;
        offset += step;
      }
      setDrag({ code: s.code, dy: offset });
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = g.current;
    if (!s || e.pointerId !== s.pointerId) return;
    if (s.mode === 'pending') {
      if (swipe) setSwipe(null);
      else onTap(s.code);
    } else if (s.mode === 'swipe') {
      const open = (swipe?.x ?? 0) < -SWIPE_OPEN / 2;
      setSwipe(open ? { code: s.code, x: -SWIPE_OPEN, settled: true } : null);
    } else if (s.mode === 'drag') {
      setDrag(null);
    }
    end();
  };

  const onPointerCancel = () => {
    if (g.current?.mode === 'drag') setDrag(null);
    if (g.current?.mode === 'swipe') setSwipe(null);
    end();
  };

  return (
    <div className="card-list" ref={listRef}>
      {codes.map((code, i) => {
        const dragging = drag?.code === code;
        const x = swipe?.code === code ? swipe.x : 0;
        return (
          <div key={code} data-code={code} className={`card-row${dragging ? ' dragging' : ''}`} style={dragging ? { transform: `translateY(${drag.dy}px)` } : undefined}>
            {x !== 0 && (
              <button className="unpin" onClick={() => { setSwipe(null); onUnpin(code); }}>
                {unpinLabel}
              </button>
            )}
            <div
              className={`card-slide${swipe?.code === code && !swipe.settled ? ' tracking' : ''}`}
              style={{ transform: `translateX(${x}px)` }}
              onPointerDown={(e) => onPointerDown(e, code, i)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerCancel}
              onContextMenu={(e) => e.preventDefault()}
            >
              {render(code)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
