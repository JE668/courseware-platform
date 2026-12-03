/**
 * 课件公式表达式求值器
 * ---------------------------------------------------------------------------
 * 铜匠课件把教材公式写在 steps[].eq / steps[].eqCal 里。为了让每个课件的
 * 仿真内核真正按教材公式计算，而不是套用通用近似，这里实现一个小型、
 * 安全的表达式语言：
 *
 *   数字        0.29  1.5e-3
 *   标识符      params / 常量 / 查表 / 内置 time
 *   运算符      + - * / % ^ (幂)
 *   比较        < <= > >= == !=
 *   逻辑        && || !
 *   三元        cond ? a : b
 *   函数        sqrt abs min max pow exp ln log10 sin cos tan asin acos
 *               atan atan2 floor ceil round sign clamp lerp if
 *   下标        TABLE[index]
 *   字符串      '蓝色'
 *
 * 求值结果可为 number 或 string（用于「状态 / 颜色 / 阶段」这类文本观测量）。
 */

export type ExprValue = number | string | boolean;
/** 解析期节点值：除标量外，查表（number[]）也要能作为下标操作的基 */
export interface FnMarker {
  /** 内部标记：函数名占位（解析期） */
  __fn: string;
}
export type NodeValue = ExprValue | number[] | FnMarker;

function isFnMarker(v: NodeValue): v is FnMarker {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && '__fn' in v;
}

export interface ExprEnv {
  /** 变量：参数、常量、查表、time */
  vars: Record<string, ExprValue | number[]>;
}

type Token =
  | { kind: 'num'; value: number }
  | { kind: 'str'; value: string }
  | { kind: 'id'; value: string }
  | { kind: 'op'; value: string }
  | { kind: 'eof' };

const OPERATORS = [
  '&&', '||', '<=', '>=', '==', '!=',
  '+', '-', '*', '/', '%', '^', '<', '>', '?', ':', '(', ')', '[', ']', ',', '!',
];

function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++;
      continue;
    }
    if (ch === '\'' || ch === '"') {
      const quote = ch;
      let j = i + 1;
      let out = '';
      while (j < src.length && src[j] !== quote) {
        if (src[j] === '\\' && j + 1 < src.length) {
          out += src[j + 1];
          j += 2;
          continue;
        }
        out += src[j];
        j++;
      }
      tokens.push({ kind: 'str', value: out });
      i = j + 1;
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      let j = i;
      while (j < src.length && /[0-9.eE]/.test(src[j])) {
        if ((src[j] === 'e' || src[j] === 'E') && /[+-]/.test(src[j + 1] || '')) j++;
        j++;
      }
      const value = Number(src.slice(i, j));
      tokens.push({ kind: 'num', value: Number.isFinite(value) ? value : 0 });
      i = j;
      continue;
    }
    if (/[A-Za-z_\u4e00-\u9fa5]/.test(ch)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_\u4e00-\u9fa5]/.test(src[j])) j++;
      tokens.push({ kind: 'id', value: src.slice(i, j) });
      i = j;
      continue;
    }
    const op = OPERATORS.find((o) => src.startsWith(o, i));
    if (op) {
      tokens.push({ kind: 'op', value: op });
      i += op.length;
      continue;
    }
    throw new Error(`表达式无法识别的字符：${ch}（位置 ${i}）`);
  }
  tokens.push({ kind: 'eof' });
  return tokens;
}

interface Parser {
  tokens: Token[];
  pos: number;
  vars: Record<string, ExprValue | number[]>;
  /** 表达式里出现的标识符（供规格校验脚本检查拼写） */
  ids?: Set<string>;
}

function peek(p: Parser): Token {
  return p.tokens[p.pos];
}

function next(p: Parser): Token {
  const t = p.tokens[p.pos];
  p.pos++;
  return t;
}

function expectOp(p: Parser, op: string): void {
  const t = next(p);
  if (t.kind !== 'op' || t.value !== op) {
    throw new Error(`表达式语法错误：期望 ${op}`);
  }
}

function truthy(v: NodeValue): boolean {
  if (isFnMarker(v)) return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string') return v.length > 0;
  return Number(v) !== 0;
}

function toNumber(v: NodeValue): number {
  if (isFnMarker(v)) return 0;
  if (Array.isArray(v)) return 0;
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v === 'boolean') return v ? 1 : 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function indexValue(base: NodeValue, idx: NodeValue): ExprValue {
  if (!Array.isArray(base)) return 0;
  const i = Math.round(toNumber(idx));
  if (i < 0 || i >= base.length) return base.length ? base[base.length - 1] : 0;
  return base[i];
}

type Fn = (args: ExprValue[]) => ExprValue;

const FUNCTIONS: Record<string, Fn> = {
  sqrt: (a) => Math.sqrt(toNumber(a[0])),
  abs: (a) => Math.abs(toNumber(a[0])),
  min: (a) => Math.min(...a.map(toNumber)),
  max: (a) => Math.max(...a.map(toNumber)),
  pow: (a) => Math.pow(toNumber(a[0]), toNumber(a[1])),
  exp: (a) => Math.exp(toNumber(a[0])),
  ln: (a) => Math.log(toNumber(a[0])),
  log10: (a) => Math.log10(toNumber(a[0])),
  log: (a) => Math.log10(toNumber(a[0])),
  sin: (a) => Math.sin(toNumber(a[0])),
  cos: (a) => Math.cos(toNumber(a[0])),
  tan: (a) => Math.tan(toNumber(a[0])),
  asin: (a) => Math.asin(toNumber(a[0])),
  acos: (a) => Math.acos(toNumber(a[0])),
  atan: (a) => Math.atan(toNumber(a[0])),
  atan2: (a) => Math.atan2(toNumber(a[0]), toNumber(a[1])),
  floor: (a) => Math.floor(toNumber(a[0])),
  ceil: (a) => Math.ceil(toNumber(a[0])),
  round: (a) => Math.round(toNumber(a[0])),
  sign: (a) => Math.sign(toNumber(a[0])),
  clamp: (a) => Math.min(Math.max(toNumber(a[0]), toNumber(a[1])), toNumber(a[2])),
  lerp: (a) => toNumber(a[0]) + (toNumber(a[1]) - toNumber(a[0])) * toNumber(a[2]),
  /** 条件函数：保留字符串分支（文本观测量用） */
  if: (a) => (truthy(a[0]) ? a[1] ?? 0 : a[2] ?? 0),
};

function asScalar(v: NodeValue): ExprValue {
  if (isFnMarker(v)) return 0;
  return Array.isArray(v) ? 0 : v;
}

function callFunction(name: string, args: NodeValue[]): ExprValue {
  const fn = FUNCTIONS[name];
  if (!fn) throw new Error(`未知函数：${name}`);
  return fn(args.map(asScalar));
}

function parseExpr(p: Parser): NodeValue {
  return parseTernary(p);
}

function parseTernary(p: Parser): NodeValue {
  const cond = parseOr(p);
  const t = peek(p);
  if (t.kind === 'op' && t.value === '?') {
    next(p);
    const whenTrue = parseTernary(p);
    expectOp(p, ':');
    const whenFalse = parseTernary(p);
    return truthy(cond) ? whenTrue : whenFalse;
  }
  return cond;
}

function parseOr(p: Parser): NodeValue {
  let left = parseAnd(p);
  for (;;) {
    const t = peek(p);
    if (t.kind !== 'op' || t.value !== '||') break;
    next(p);
    const right = parseAnd(p);
    left = truthy(left) ? left : right;
  }
  return left;
}

function parseAnd(p: Parser): NodeValue {
  let left = parseCompare(p);
  for (;;) {
    const t = peek(p);
    if (t.kind !== 'op' || t.value !== '&&') break;
    next(p);
    const right = parseCompare(p);
    left = truthy(left) && truthy(right) ? left : right;
  }
  return left;
}

function parseCompare(p: Parser): NodeValue {
  let left = parseAdditive(p);
  for (;;) {
    const t = peek(p);
    if (t.kind !== 'op') break;
    if (!['<', '<=', '>', '>=', '==', '!='].includes(t.value)) break;
    next(p);
    const right = parseAdditive(p);
    if (t.value === '==' || t.value === '!=') {
      const same = typeof left === 'string' || typeof right === 'string'
        ? String(left) === String(right)
        : toNumber(left) === toNumber(right);
      left = t.value === '==' ? same : !same;
      continue;
    }
    const l = toNumber(left);
    const r = toNumber(right);
    switch (t.value) {
      case '<': left = l < r; break;
      case '<=': left = l <= r; break;
      case '>': left = l > r; break;
      default: left = l >= r; break;
    }
  }
  return left;
}

function parseAdditive(p: Parser): NodeValue {
  let left = parseMultiplicative(p);
  for (;;) {
    const t = peek(p);
    if (t.kind !== 'op' || (t.value !== '+' && t.value !== '-')) break;
    next(p);
    const right = parseMultiplicative(p);
    if (t.value === '+' && (typeof left === 'string' || typeof right === 'string')) {
      left = `${left}${right}`;
    } else {
      left = toNumber(left) + (t.value === '+' ? 1 : -1) * toNumber(right);
    }
  }
  return left;
}

function parseMultiplicative(p: Parser): NodeValue {
  let left = parseUnary(p);
  for (;;) {
    const t = peek(p);
    if (t.kind !== 'op' || !['*', '/', '%'].includes(t.value)) break;
    next(p);
    const right = parseUnary(p);
    const l = toNumber(left);
    const r = toNumber(right);
    if (t.value === '*') left = l * r;
    else if (t.value === '/') left = r === 0 ? 0 : l / r;
    else left = r === 0 ? 0 : l % r;
  }
  return left;
}

function parseUnary(p: Parser): NodeValue {
  const t = peek(p);
  if (t.kind === 'op' && (t.value === '-' || t.value === '+' || t.value === '!')) {
    next(p);
    const operand = parseUnary(p);
    if (t.value === '-') return -toNumber(operand);
    if (t.value === '+') return toNumber(operand);
    return !truthy(operand);
  }
  return parsePower(p);
}

function parsePower(p: Parser): NodeValue {
  const base = parsePostfix(p);
  const t = peek(p);
  if (t.kind === 'op' && t.value === '^') {
    next(p);
    const exponent = parseUnary(p);
    return Math.pow(toNumber(base), toNumber(exponent));
  }
  return base;
}

function parsePostfix(p: Parser): NodeValue {
  let node = parsePrimary(p);
  for (;;) {
    const t = peek(p);
    if (t.kind !== 'op') break;
    if (t.value === '(') {
      next(p);
      const args: NodeValue[] = [];
      const closing = peek(p);
      if (!(closing.kind === 'op' && closing.value === ')')) {
        for (;;) {
          args.push(parseExpr(p));
          const sep = peek(p);
          if (sep.kind === 'op' && sep.value === ',') {
            next(p);
            continue;
          }
          break;
        }
      }
      expectOp(p, ')');
      const fname = isFnMarker(node) ? node.__fn : String(node);
      node = callFunction(fname, args);
      continue;
    }
    if (t.value === '[') {
      next(p);
      const idx = parseExpr(p);
      expectOp(p, ']');
      node = indexValue(node, idx);
      continue;
    }
    break;
  }
  return node;
}

function parsePrimary(p: Parser): NodeValue {
  const t = next(p);
  if (t.kind === 'num') return t.value;
  if (t.kind === 'str') return t.value;
  if (t.kind === 'op' && t.value === '(') {
    const v = parseExpr(p);
    expectOp(p, ')');
    return v;
  }
  if (t.kind === 'id') {
    const nextTok = peek(p);
    if (nextTok.kind === 'op' && nextTok.value === '(') {
      p.ids?.add(t.value);
      return { __fn: t.value };
    }
    p.ids?.add(t.value);
    const value = p.vars[t.value];
    if (value === undefined) return 0;
    return value;
  }
  throw new Error('表达式语法错误');
}

const tokenCache = new Map<string, Token[]>();

/** 求值一个表达式；未知变量按 0 处理，出错时返回 fallback。 */
export function evaluate(expr: string, env: ExprEnv, fallback: ExprValue = 0): ExprValue {
  try {
    let tokens = tokenCache.get(expr);
    if (!tokens) {
      tokens = tokenize(expr);
      tokenCache.set(expr, tokens);
    }
    const parser: Parser = { tokens, pos: 0, vars: env.vars };
    const value = parseExpr(parser);
    if (typeof value === 'number' && !Number.isFinite(value)) return fallback;
    if (Array.isArray(value) || isFnMarker(value)) return fallback;
    return value;
  } catch {
    return fallback;
  }
}

/**
 * 严格求值：解析或求值出错时抛出异常（用于规格校验脚本定位问题）。
 */
export function evaluateStrict(expr: string, env: ExprEnv): ExprValue {
  let tokens = tokenCache.get(expr);
  if (!tokens) {
    tokens = tokenize(expr);
    tokenCache.set(expr, tokens);
  }
  const parser: Parser = { tokens, pos: 0, vars: env.vars };
  const value = parseExpr(parser);
  if (typeof value === 'number' && !Number.isFinite(value)) {
    throw new Error(`表达式结果不是有限数值：${expr}`);
  }
  if (Array.isArray(value) || isFnMarker(value)) {
    throw new Error(`表达式结果不是标量：${expr}`);
  }
  return value;
}

/** 求值为数字（非法时回退 fallback）。 */
export function evaluateNumber(expr: string, env: ExprEnv, fallback = 0): number {
  const v = evaluate(expr, env, fallback);
  return toNumber(v);
}

/**
 * 收集表达式中出现的全部标识符（变量 / 函数名）。
 * 规格校验脚本用它检查表达式是否引用了不存在的参数或常量。
 */
export function collectIdentifiers(expr: string): string[] {
  try {
    const tokens = tokenize(expr);
    const ids = new Set<string>();
    const parser: Parser = { tokens, pos: 0, vars: {}, ids };
    parseExpr(parser);
    return [...ids];
  } catch {
    return [];
  }
}

/** 求值时收集实际使用到的标识符（区分函数与变量）。 */
export function usedVariables(expr: string): string[] {
  const ids = collectIdentifiers(expr);
  const fnNames = new Set(Object.keys(FUNCTIONS));
  return ids.filter((id) => !fnNames.has(id));
}
