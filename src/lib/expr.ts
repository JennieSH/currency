// Calculator expression handling. An expression is a string of numbers and the
// operators + − × ÷ (the display characters), e.g. "1000+50×2".

export const OPERATORS = ['+', '−', '×', '÷'] as const;
export type Operator = (typeof OPERATORS)[number];
export type Key = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | Operator;

const MAX_DIGITS = 15;

const isOperator = (c: string): c is Operator => (OPERATORS as readonly string[]).includes(c);

/** The number currently being typed (after the last operator). */
function lastNumber(expr: string): string {
  const m = expr.match(/[^+−×÷]*$/);
  return m ? m[0] : '';
}

/** Apply one key press to an expression and return the new expression. */
export function pressKey(expr: string, key: Key): string {
  const last = expr.at(-1) ?? '';

  if (isOperator(key)) {
    if (expr === '') return '';
    // Consecutive operators: the last one pressed wins.
    if (isOperator(last)) return expr.slice(0, -1) + key;
    // "5." + op -> "5" + op
    if (last === '.') return expr.slice(0, -1) + key;
    return expr + key;
  }

  const num = lastNumber(expr);

  if (key === '.') {
    if (num.includes('.')) return expr;
    return expr + (num === '' ? '0.' : '.');
  }

  // Digit
  if (num.replace('.', '').length >= MAX_DIGITS) return expr;
  if (num === '0') return expr.slice(0, -1) + key; // no leading zeros
  return expr + key;
}

type Token = number | Operator;

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let buf = '';
  for (const c of expr) {
    if (isOperator(c)) {
      if (buf !== '') tokens.push(Number(buf));
      buf = '';
      tokens.push(c);
    } else {
      buf += c;
    }
  }
  if (buf !== '' && buf !== '.') tokens.push(Number(buf));
  // An unfinished expression like "100+" is evaluated as "100".
  while (tokens.length && typeof tokens.at(-1) !== 'number') tokens.pop();
  return tokens;
}

/**
 * Evaluate with × ÷ before + −.
 * Returns 0 for an empty expression and null when it divides by zero.
 */
export function evaluate(expr: string): number | null {
  const tokens = tokenize(expr);
  if (tokens.length === 0) return 0;

  // First pass: × and ÷
  const terms: number[] = [];
  const signs: Operator[] = [];
  let acc = tokens[0] as number;
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i] as Operator;
    const n = tokens[i + 1] as number;
    if (op === '×') acc *= n;
    else if (op === '÷') {
      if (n === 0) return null;
      acc /= n;
    } else {
      terms.push(acc);
      signs.push(op);
      acc = n;
    }
  }
  terms.push(acc);

  // Second pass: + and −
  let result = terms[0];
  for (let i = 0; i < signs.length; i++) {
    result = signs[i] === '+' ? result + terms[i + 1] : result - terms[i + 1];
  }
  return result;
}

/** True when the expression has an operator, i.e. it is more than a plain number. */
export function hasOperator(expr: string): boolean {
  return [...expr].some(isOperator);
}
