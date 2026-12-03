/**
 * 铜匠实验室（sdvch/tongjiang-lab）单 HTML 课件的静态提取器。
 *
 * 铜匠课件把全部教研内容内嵌在一个 <script> 里，变量名逐文件不同（不能用固定名字找），
 * 且大量使用变量引用（如 label:ge.tilt、sliders:[i]），因此这里用 TypeScript Compiler API
 * 做 AST 解析 + 静态求值，不执行页面脚本、不依赖 DOM。
 *
 * 用法:
 *   import { parseTongjiangFile } from './lib/tongjiang-extract';
 *   const data = parseTongjiangFile('/path/to/xxx.html');
 */

import fs from 'fs';
import ts from 'typescript';

export interface TjSlider {
  key: string;
  label: string;
  icon?: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
  ref?: number;
  fill?: string;
  ticks?: Array<{ v: number; t: string }>;
}

export interface TjSwitch {
  key: string;
  label: string;
  icon?: string;
  on?: string;
  off?: string;
  toast?: { on?: string; off?: string };
}

export interface TjSub {
  key: string;
  label: string;
  cal?: string;
  bar?: number[];
}

export interface TjMain { key: string; label: string; smooth?: number; pill?: Record<string, string> }

export interface TjStep {
  tag: string;
  q?: string;
  unit?: number;
  layers?: string[];
  hi?: string;
  act?: { kind: string; key?: string; want?: boolean; text?: string };
  expect?: { text?: string };
  concl?: string;
  ref?: string;
  points?: string[];
  exam?: string;
  eq?: string;
  eqCal?: string;
  tags?: string[];
  start?: Record<string, number | boolean>;
  chain?: number | number[] | string;
}

export interface TjQuizItem {
  tag?: string;
  unit?: number;
  q: string;
  opts?: string[];
  ans?: number;
  why?: string;
}

export interface TjMeta {
  slug?: string;
  title?: string;
  subject?: string;
  type?: string;
  locate?: string;
  cover?: number;
}

export interface TongjiangData {
  meta: TjMeta | null;
  top: { title?: string; total?: string } | null;
  mainline: { q?: string; chain?: unknown[] } | null;
  units: Array<{ no?: number; name?: string; short?: string; brief?: string; color?: string }> | null;
  steps: TjStep[] | null;
  quiz: { list?: TjQuizItem[]; tag?: string; unit?: string; q?: string } | null;
  foot: { note?: string; keys?: string[] } | null;
  panel: Record<string, string> | null;
  ui: Record<string, unknown> | null;
  layers: unknown[] | null;
  sliders: TjSlider[] | null;
  switches: TjSwitch[] | null;
  main: TjMain | null;
  subs: TjSub[] | null;
  exam: Record<string, unknown> | null;
  record: Record<string, unknown> | null;
  chart: Record<string, unknown> | null;
  /** 课件初始状态（铜匠 REF 对象）：参数 → 初始数值 / 布尔开关 */
  initialState: Record<string, number>;
  hasConfig: boolean;
  hasConsole: boolean;
}

const UNKNOWN = Symbol('unknown');

/** 从 HTML 中取出唯一一段业务脚本（跳过 three.js 之类的库）。 */
function extractScriptSource(html: string): string {
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (scripts.length === 0) return '';
  // 业务脚本通常是含中文内容最多的那段
  let best = scripts[0];
  let bestScore = -1;
  for (const s of scripts) {
    const score = (s.match(/[\u4e00-\u9fa5]/g) || []).length;
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return best;
}

/**
 * 解析一个铜匠课件 HTML，返回其内嵌的教研数据结构。
 * 找不到课件配置对象时 meta / steps 等字段为 null。
 */
export function parseTongjiangFile(file: string): TongjiangData {
  const html = fs.readFileSync(file, 'utf8');
  const src = extractScriptSource(html);
  const sf = ts.createSourceFile('courseware.js', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);

  const topVars = new Map<string, ts.Expression>();
  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const d of st.declarationList.declarations) {
      if (ts.isIdentifier(d.name) && d.initializer) topVars.set(d.name.text, d.initializer);
    }
  }

  const cache = new Map<string, unknown>();

  function ev(node: ts.Expression | undefined, depth = 0): unknown {
    if (!node || depth > 16) return UNKNOWN;
    switch (node.kind) {
      case ts.SyntaxKind.StringLiteral:
        return node.text;
      case ts.SyntaxKind.NumericLiteral:
        return Number(node.text);
      case ts.SyntaxKind.TrueKeyword:
        return true;
      case ts.SyntaxKind.FalseKeyword:
        return false;
      case ts.SyntaxKind.NullKeyword:
        return null;
      case ts.SyntaxKind.Identifier: {
        if (node.text === 'undefined') return undefined;
        if (node.text === 'NaN') return NaN;
        const init = topVars.get(node.text);
        if (!init) return UNKNOWN;
        if (cache.has(node.text)) return cache.get(node.text);
        cache.set(node.text, UNKNOWN);
        const v = ev(init, depth + 1);
        cache.set(node.text, v);
        return v;
      }
      case ts.SyntaxKind.PropertyAccessExpression: {
        const base = ev(node.expression, depth + 1);
        if (base === UNKNOWN || base === null || base === undefined) return UNKNOWN;
        if (typeof base !== 'object') return UNKNOWN;
        const key = node.name.text;
        return key in (base as Record<string, unknown>) ? (base as Record<string, unknown>)[key] : UNKNOWN;
      }
      case ts.SyntaxKind.ElementAccessExpression: {
        const base = ev(node.expression, depth + 1);
        const idx = ev(node.argumentExpression, depth + 1);
        if (base === UNKNOWN || idx === UNKNOWN || base === null || base === undefined) return UNKNOWN;
        const value = (base as Record<string, unknown>)[String(idx)];
        return value === undefined ? UNKNOWN : value;
      }
      case ts.SyntaxKind.ObjectLiteralExpression: {
        const out: Record<string, unknown> = {};
        for (const p of node.properties) {
          if (ts.isPropertyAssignment(p)) {
            const key = ts.isComputedPropertyName(p.name) ? UNKNOWN : p.name.getText(sf).replace(/^['"]|['"]$/g, '');
            if (key === UNKNOWN) continue;
            let v = ev(p.initializer, depth + 1);
            if (v === UNKNOWN) v = undefined;
            out[key] = v;
          } else if (ts.isShorthandPropertyAssignment(p)) {
            const v = ev(p.name, depth + 1);
            out[p.name.text] = v === UNKNOWN ? undefined : v;
          } else if (ts.isSpreadAssignment(p)) {
            const v = ev(p.expression, depth + 1);
            if (v && typeof v === 'object') Object.assign(out, v);
          }
        }
        return out;
      }
      case ts.SyntaxKind.ArrayLiteralExpression: {
        const arr: unknown[] = [];
        for (const e of node.elements) {
          if (ts.isSpreadElement(e)) {
            const v = ev(e.expression, depth + 1);
            if (Array.isArray(v)) arr.push(...v);
            continue;
          }
          const v = ev(e, depth + 1);
          arr.push(v === UNKNOWN ? undefined : v);
        }
        return arr;
      }
      case ts.SyntaxKind.ParenthesizedExpression:
        return ev(node.expression, depth + 1);
      case ts.SyntaxKind.PrefixUnaryExpression: {
        const v = ev(node.operand, depth + 1);
        if (v === UNKNOWN) return UNKNOWN;
        if (node.operator === ts.SyntaxKind.MinusToken) return -(v as number);
        if (node.operator === ts.SyntaxKind.ExclamationToken) return !v;
        if (node.operator === ts.SyntaxKind.PlusToken) return +(v as number);
        return UNKNOWN;
      }
      case ts.SyntaxKind.BinaryExpression: {
        const l = ev(node.left, depth + 1);
        const r = ev(node.right, depth + 1);
        if (l === UNKNOWN || r === UNKNOWN) return UNKNOWN;
        switch (node.operatorToken.kind) {
          case ts.SyntaxKind.PlusToken:
            return typeof l === 'string' || typeof r === 'string' ? String(l) + String(r) : (l as number) + (r as number);
          case ts.SyntaxKind.MinusToken:
            return (l as number) - (r as number);
          case ts.SyntaxKind.AsteriskToken:
            return (l as number) * (r as number);
          case ts.SyntaxKind.SlashToken:
            return (l as number) / (r as number);
          case ts.SyntaxKind.PercentToken:
            return (l as number) % (r as number);
          case ts.SyntaxKind.EqualsEqualsEqualsToken:
            return l === r;
          case ts.SyntaxKind.EqualsEqualsToken:
            return l == r;
          case ts.SyntaxKind.ExclamationEqualsEqualsToken:
            return l !== r;
          case ts.SyntaxKind.LessThanToken:
            return (l as number) < (r as number);
          case ts.SyntaxKind.GreaterThanToken:
            return (l as number) > (r as number);
          case ts.SyntaxKind.LessThanEqualsToken:
            return (l as number) <= (r as number);
          case ts.SyntaxKind.GreaterThanEqualsToken:
            return (l as number) >= (r as number);
          default:
            return UNKNOWN;
        }
      }
      case ts.SyntaxKind.NoSubstitutionTemplateLiteral:
        return node.text;
      case ts.SyntaxKind.TemplateExpression: {
        let s = node.head.text;
        for (const sp of node.templateSpans) {
          s += String(ev(sp.expression, depth + 1));
          s += sp.literal.text;
        }
        return s;
      }
      case ts.SyntaxKind.ConditionalExpression: {
        const cond = ev(node.condition, depth + 1);
        if (cond === UNKNOWN) return UNKNOWN;
        return cond ? ev(node.whenTrue, depth + 1) : ev(node.whenFalse, depth + 1);
      }
      default:
        return UNKNOWN;
    }
  }

  function objProps(node: ts.Expression | undefined): Record<string, ts.Expression> {
    const out: Record<string, ts.Expression> = {};
    if (!node || !ts.isObjectLiteralExpression(node)) return out;
    for (const p of node.properties) {
      if (ts.isPropertyAssignment(p)) out[p.name.getText(sf).replace(/^['"]|['"]$/g, '')] = p.initializer;
    }
    return out;
  }

  function findByProps(pred: (props: Record<string, ts.Expression>) => boolean) {
    for (const init of topVars.values()) {
      if (!ts.isObjectLiteralExpression(init)) continue;
      const props = objProps(init);
      if (pred(props)) return props;
    }
    return null;
  }

  const cfgProps = findByProps((p) => 'meta' in p && ts.isObjectLiteralExpression(p.meta));
  const consoleProps = findByProps((p) => 'sliders' in p && 'switches' in p);

  const get = <T,>(props: Record<string, ts.Expression> | null, key: string): T | null => {
    if (!props || !props[key]) return null;
    const v = ev(props[key]);
    return v === UNKNOWN ? null : (v as T);
  };

  /**
   * 铜匠把课件初始状态放在一个顶层对象里（变量名逐文件不同，如 xa / S0 / l_）。
   * 特征：属性名覆盖 ≥60% 的滑块与开关 key。用它来还原真实的初始开关状态，
   * 而不是把开关一律默认成 0。
   */
  const controlKeys = new Set<string>();
  for (const s of get<TjSlider[]>(consoleProps, 'sliders') || []) if (s?.key) controlKeys.add(s.key);
  for (const s of get<TjSwitch[]>(consoleProps, 'switches') || []) if (s?.key) controlKeys.add(s.key);

  const initialState: Record<string, number> = {};
  if (controlKeys.size > 0) {
    // 逐级放宽命中门槛：先要覆盖多数控件，再退到「覆盖全部滑块」，最后退到「任意命中」。
    const sliderKeys = new Set<string>();
    for (const s of get<TjSlider[]>(consoleProps, 'sliders') || []) if (s?.key) sliderKeys.add(s.key);
    const passes = [
      (hit: string[]) => hit.length >= Math.max(1, Math.ceil(controlKeys.size * 0.6)),
      (hit: string[]) => sliderKeys.size > 0 && hit.filter((k) => sliderKeys.has(k)).length === sliderKeys.size,
      (hit: string[]) => hit.length >= 1,
    ];
    for (const pass of passes) {
      for (const init of topVars.values()) {
        if (!ts.isObjectLiteralExpression(init)) continue;
        const props = objProps(init);
        const hit = Object.keys(props).filter((k) => controlKeys.has(k));
        if (!pass(hit)) continue;
        const candidate: Record<string, number> = {};
        for (const k of hit) {
          const v = ev(props[k]);
          if (typeof v === 'number' && Number.isFinite(v)) candidate[k] = v;
          else if (typeof v === 'boolean') candidate[k] = v ? 1 : 0;
        }
        if (Object.keys(candidate).length > 0) {
          Object.assign(initialState, candidate);
          break;
        }
      }
      if (Object.keys(initialState).length > 0) break;
    }
  }

  return {
    meta: get<TjMeta>(cfgProps, 'meta'),
    top: get(cfgProps, 'top'),
    mainline: get(cfgProps, 'mainline'),
    units: get(cfgProps, 'units'),
    steps: get<TjStep[]>(cfgProps, 'steps'),
    quiz: get(cfgProps, 'quiz'),
    foot: get(cfgProps, 'foot'),
    panel: get(cfgProps, 'panel'),
    ui: get(cfgProps, 'ui'),
    layers: get(cfgProps, 'layers'),
    sliders: get<TjSlider[]>(consoleProps, 'sliders'),
    switches: get<TjSwitch[]>(consoleProps, 'switches'),
    main: get<TjMain>(consoleProps, 'main'),
    subs: get<TjSub[]>(consoleProps, 'subs'),
    exam: get(consoleProps, 'exam'),
    record: get(consoleProps, 'record'),
    chart: get(consoleProps, 'chart'),
    initialState,
    hasConfig: !!cfgProps,
    hasConsole: !!consoleProps,
  };
}
