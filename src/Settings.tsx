import type { Dispatch, SetStateAction } from 'react';
import type { Strings } from './i18n';
import { formatDateTime } from './lib/format';
import type { RatesState } from './rates';
import type { AppState, LangPref, ThemePref } from './store';
import { IconBack } from './icons';

type Props = {
  state: AppState;
  setState: Dispatch<SetStateAction<AppState>>;
  rates: RatesState;
  t: Strings;
  onBack: () => void;
};

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="segmented" role="radiogroup">
      {options.map(([v, label]) => (
        <button key={v} role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export default function Settings({ state, setState, rates, t, onBack }: Props) {
  return (
    <div className="page">
      <header className="settings-header">
        <button className="tool" onClick={onBack} aria-label={t.back}><IconBack /></button>
        <h1>{t.settings}</h1>
        <span className="tool-spacer" />
      </header>

      <div className="settings">
        <section className="group">
          <h2>{t.language}</h2>
          <Segmented<LangPref>
            value={state.lang}
            options={[['auto', t.auto], ['zh', '中文'], ['en', 'English']]}
            onChange={(v) => setState((s) => ({ ...s, lang: v }))}
          />
        </section>

        <section className="group">
          <h2>{t.theme}</h2>
          <Segmented<ThemePref>
            value={state.theme}
            options={[['auto', t.auto], ['light', t.light], ['dark', t.dark]]}
            onChange={(v) => setState((s) => ({ ...s, theme: v }))}
          />
        </section>

        <section className="group">
          <h2>{t.rates}</h2>
          <dl className="info">
            <dt>{t.updatedAt}</dt>
            <dd>{rates.status === 'ok' ? formatDateTime(rates.data.updated) : '—'}</dd>
            <dt>{t.source}</dt>
            <dd>
              <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">ExchangeRate-API</a>
            </dd>
          </dl>
          <p className="note">{t.midNote}</p>
        </section>
      </div>
    </div>
  );
}
