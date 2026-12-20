import { useMemo, useRef, useState } from 'react';
import { BY_CODE, CURRENCIES, POPULAR, flagUrl, matches, type Currency } from './data/currencies';
import { currencyName, type Lang, type Strings } from './i18n';
import { IconBack, IconGear, IconSearch } from './icons';

type Props = {
  pinned: string[];
  lang: Lang;
  t: Strings;
  onToggle: (code: string) => void;
  onBack: () => void;
  onSettings: () => void;
};

type Section = { id: string; title: string; index?: string; items: Currency[] };

export default function ListPage({ pinned, lang, t, onToggle, onBack, onSettings }: Props) {
  const [query, setQuery] = useState('');
  const [confirming, setConfirming] = useState<Currency | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pinnedSet = new Set(pinned);

  const sections = useMemo<Section[]>(() => {
    if (query.trim()) {
      const hits = CURRENCIES.filter((c) => matches(c, query));
      const rank = (c: Currency) => (pinned.includes(c.code) ? pinned.indexOf(c.code) : Infinity);
      hits.sort((a, b) => rank(a) - rank(b) || a.code.localeCompare(b.code));
      return [{ id: 'results', title: '', items: hits }];
    }
    const out: Section[] = [];
    if (pinned.length) out.push({ id: 'pinned', title: t.pinned, index: '★', items: pinned.map((c) => BY_CODE[c]) });
    const popular = POPULAR.filter((c) => !pinned.includes(c)).map((c) => BY_CODE[c]);
    if (popular.length) out.push({ id: 'popular', title: t.popular, index: '#', items: popular });
    const byLetter = new Map<string, Currency[]>();
    for (const c of CURRENCIES) {
      const l = c.code[0];
      byLetter.set(l, [...(byLetter.get(l) ?? []), c]);
    }
    for (const [l, items] of byLetter) out.push({ id: `l-${l}`, title: l, index: l, items });
    return out;
  }, [query, pinned, t]);

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
  };

  // Let a finger slide along the index, like the iOS contacts list.
  const onIndexPointer = (e: React.PointerEvent) => {
    if (e.type === 'pointermove' && e.buttons === 0 && e.pointerType === 'mouse') return;
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const id = el?.dataset.target;
    if (id) jumpTo(id);
  };

  return (
    <div className="page">
      <header className="list-header">
        <button className="tool" onClick={onBack} aria-label={t.back}><IconBack /></button>
        <label className="search">
          <IconSearch size={20} />
          <input
            type="search"
            value={query}
            placeholder={t.search}
            onChange={(e) => setQuery(e.target.value)}
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="search"
          />
        </label>
        <button className="tool" onClick={onSettings} aria-label={t.settings}><IconGear /></button>
      </header>

      <div className="list-scroll" ref={scrollRef}>
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="list-section">
            {s.title && <h2 className="section-title">{s.title}</h2>}
            {s.items.map((c) => (
              <button key={c.code} className="row" onClick={() => (pinnedSet.has(c.code) ? setConfirming(c) : onToggle(c.code))} aria-pressed={pinnedSet.has(c.code)}>
                <img className="flag" src={flagUrl(c)} alt="" loading="lazy" />
                <span className="row-text">
                  <span className="code">{c.code}</span>
                  <span className="name">{currencyName(c, lang)}</span>
                </span>
                {pinnedSet.has(c.code) && <span className="dot" />}
              </button>
            ))}
          </section>
        ))}
        {query.trim() && sections[0].items.length === 0 && <p className="empty">{t.noResults}</p>}
      </div>

      {!query.trim() && (
        <nav className="index-bar" onPointerDown={onIndexPointer} onPointerMove={onIndexPointer}>
          {sections
            .filter((s) => s.index)
            .map((s) => (
              <span key={s.id} data-target={s.id}>{s.index}</span>
            ))}
        </nav>
      )}

      {confirming && (
        <div className="dialog-backdrop" onClick={() => setConfirming(null)}>
          <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="unpin-title" onClick={(e) => e.stopPropagation()}>
            <img className="flag" src={flagUrl(confirming)} alt="" />
            <h2 id="unpin-title">{t.unpinTitle(confirming.code, currencyName(confirming, lang))}</h2>
            <p>{t.unpinBody}</p>
            <div className="dialog-actions">
              <button className="btn" onClick={() => setConfirming(null)} autoFocus>{t.cancel}</button>
              <button
                className="btn danger"
                onClick={() => {
                  onToggle(confirming.code);
                  setConfirming(null);
                }}
              >
                {t.unpin}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
