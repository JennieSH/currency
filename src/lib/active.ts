import { convert, type Rates } from './convert';
import { evaluate } from './expr';

/** The calculator part of the app state. */
export type Calc = {
  /** Currency the expression is typed in. */
  active: string;
  /** Raw expression as typed, e.g. "1000+50". */
  expr: string;
  /** Next digit replaces expr instead of appending (right after switching currency). */
  fresh: boolean;
  /**
   * Full-precision value carried over when switching currency. expr only holds
   * it rounded to 2 decimals for display, so while the user has not typed
   * anything yet this is the amount, and switching back and forth never drifts.
   */
  exact: number | null;
};

/** The amount currently entered, in the active currency (null on division by zero). */
export function currentAmount(c: Calc): number | null {
  return c.fresh && c.exact !== null ? c.exact : evaluate(c.expr);
}

/** Turn a value into an expression the user can keep typing on (2 decimals). */
export function valueToExpr(v: number | null): string {
  if (v === null || !Number.isFinite(v)) return '';
  const s = String(Math.abs(v) < 0.01 && v !== 0 ? Number(v.toPrecision(3)) : Math.round(v * 100) / 100);
  return /e/i.test(s) || s.startsWith('-') ? '' : s;
}

/** Make another currency the active one, converting the current amount into it. */
export function activate<T extends Calc>(c: T, code: string, rates: Rates | null): T {
  if (code === c.active) return c;
  const amount = currentAmount(c);
  const value = amount === null || !rates ? null : convert(amount, c.active, code, rates);
  return { ...c, active: code, expr: valueToExpr(value), exact: value, fresh: true };
}
