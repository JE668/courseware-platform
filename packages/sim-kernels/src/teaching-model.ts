/**
 * 教学近似模型（Teaching Model）
 * ---------------------------------------------------------------------------
 * 铜匠 54 门课件的原始模型函数在 HTML 中已被压缩混淆（U0/B0/Ro…），
 * 无法通用反解。本模块为「课件内核」提供统一的、可解释的近似求解器：
 *
 *   1. 由参数标签/单位/符号推断物理量（force / mass / accel / velocity …）；
 *   2. 由观测量标签推断目标物理量；
 *   3. 命中定量关系表时按教材公式计算（a=F/m、P=UI、c=n/V、q=CU …）；
 *   4. 未命中时退化为「影响参数等权平均」的近似，并写入 warnings 说明；
 *   5. 观测量若带「默认工况锚点」（取自课件原文），则在默认参数下标定回锚点值。
 *
 * 教材溯源信息（TextbookRef）由教研内容生成器写入内核本体，
 * 本模块只负责数值模型，不改写任何教材引用。
 */

import type { SimKernelInput, SimKernelOutput, SimObservable, SimParam } from '@courseware/core';
import { inferQuantity, type Quantity } from './quantity';

export type { Quantity };

/**
 * 依据标签（必要时结合单位 / key）推断物理量。
 * 优先顺序：单位 → 标签末尾物理符号 → 标签关键词。
 */
export function quantityOf(label: string): Quantity {
  return inferQuantity({ label });
}

type Bag = Map<Quantity, number>;

function pick(bag: Bag, q: Quantity): number | undefined {
  return bag.get(q);
}

function safeDiv(a: number | undefined, b: number | undefined): number | undefined {
  if (a === undefined || b === undefined || b === 0) return undefined;
  return a / b;
}

function safeMul(a: number | undefined, b: number | undefined): number | undefined {
  if (a === undefined || b === undefined) return undefined;
  return a * b;
}

/** 目标量 ← 来源量的定量关系（教材公式） */
function relation(target: Quantity, bag: Bag): { value: number; formula: string } | undefined {
  const F = pick(bag, 'force');
  const M = pick(bag, 'mass');
  const A = pick(bag, 'accel');
  const V = pick(bag, 'velocity');
  const T = pick(bag, 'time');
  const S = pick(bag, 'displacement');
  const W = pick(bag, 'work');
  const E = pick(bag, 'energy');
  const P = pick(bag, 'pressure');
  const VO = pick(bag, 'volume');
  const C = pick(bag, 'concentration');
  const N = pick(bag, 'amount');
  const I = pick(bag, 'current');
  const U = pick(bag, 'voltage');
  const R = pick(bag, 'resistance');
  const FR = pick(bag, 'frequency');
  const WL = pick(bag, 'wavelength');
  const CH = pick(bag, 'charge');
  const PW = pick(bag, 'power');
  const CAP = pick(bag, 'capacitance');

  switch (target) {
    case 'accel': {
      const v = safeDiv(F, M);
      return v === undefined ? undefined : { value: v, formula: 'a = F / m' };
    }
    case 'force': {
      const v = safeMul(M, A);
      return v === undefined ? undefined : { value: v, formula: 'F = m · a' };
    }
    case 'velocity': {
      const v1 = safeMul(A, T);
      if (v1 !== undefined) return { value: v1, formula: 'v = a · t' };
      const v2 = safeDiv(S, T);
      if (v2 !== undefined) return { value: v2, formula: 'v = s / t' };
      const v3 = safeMul(WL, FR);
      return v3 === undefined ? undefined : { value: v3, formula: 'v = λ · f' };
    }
    case 'displacement': {
      const v1 = safeMul(V, T);
      return v1 === undefined ? undefined : { value: v1, formula: 's = v · t' };
    }
    case 'work': {
      const v1 = safeMul(F, S);
      if (v1 !== undefined) return { value: v1, formula: 'W = F · s' };
      const v2 = safeMul(PW, T);
      if (v2 !== undefined) return { value: v2, formula: 'W = P · t' };
      if (E !== undefined) return { value: E, formula: 'W = E（能量守恒视角）' };
      return undefined;
    }
    case 'energy': {
      const v1 = safeMul(safeMul(M, V), V);
      if (v1 !== undefined) return { value: 0.5 * v1, formula: 'Eₖ = ½mv²' };
      const v2 = safeMul(F, S);
      if (v2 !== undefined) return { value: v2, formula: 'E = F · s' };
      const v3 = safeMul(safeMul(CAP, U), U);
      return v3 === undefined ? undefined : { value: 0.5 * v3, formula: 'E = ½CU²' };
    }
    case 'power': {
      const v1 = safeDiv(W, T);
      if (v1 !== undefined) return { value: v1, formula: 'P = W / t' };
      const v2 = safeMul(U, I);
      if (v2 !== undefined) return { value: v2, formula: 'P = UI' };
      const v3 = safeMul(F, V);
      return v3 === undefined ? undefined : { value: v3, formula: 'P = F · v' };
    }
    case 'current': {
      const v = safeDiv(U, R);
      return v === undefined ? undefined : { value: v, formula: 'I = U / R' };
    }
    case 'voltage': {
      const v = safeMul(I, R);
      return v === undefined ? undefined : { value: v, formula: 'U = IR' };
    }
    case 'resistance': {
      const v = safeDiv(U, I);
      return v === undefined ? undefined : { value: v, formula: 'R = U / I' };
    }
    case 'concentration': {
      const v = safeDiv(N, VO);
      return v === undefined ? undefined : { value: v, formula: 'c = n / V' };
    }
    case 'amount': {
      const v = safeMul(C, VO);
      return v === undefined ? undefined : { value: v, formula: 'n = c · V' };
    }
    case 'density': {
      const v = safeDiv(M, VO);
      return v === undefined ? undefined : { value: v, formula: 'ρ = m / V' };
    }
    case 'pressure': {
      const v = safeDiv(F, VO);
      return v === undefined ? undefined : { value: v, formula: 'p = F / S' };
    }
    case 'volume': {
      const v = safeDiv(N, C);
      return v === undefined ? undefined : { value: v, formula: 'V = n / c' };
    }
    case 'temperature': {
      const v = safeMul(P, VO);
      return v === undefined ? undefined : { value: v, formula: 'T ∝ pV（理想气体）' };
    }
    case 'rate': {
      const v = safeDiv(N, T);
      return v === undefined ? undefined : { value: v, formula: 'v = Δn / Δt' };
    }
    case 'charge': {
      const v1 = safeMul(I, T);
      if (v1 !== undefined) return { value: v1, formula: 'q = I · t' };
      const v2 = safeMul(CAP, U);
      return v2 === undefined ? undefined : { value: v2, formula: 'q = C · U' };
    }
    case 'capacitance': {
      const v = safeDiv(CH, U);
      return v === undefined ? undefined : { value: v, formula: 'C = q / U' };
    }
    case 'frequency': {
      const v = safeDiv(1, T);
      return v === undefined ? undefined : { value: v, formula: 'f = 1 / T' };
    }
    case 'wavelength': {
      const v = safeDiv(V, FR);
      return v === undefined ? undefined : { value: v, formula: 'λ = v / f' };
    }
    case 'ph': {
      const v = safeDiv(1, C);
      if (v === undefined) return undefined;
      return { value: -Math.log10(v), formula: 'pH = -lg c(H⁺)' };
    }
    default:
      return undefined;
  }
}

function round(value: number, precision: number | undefined): number {
  const p = precision === undefined ? 2 : Math.max(0, Math.min(10, precision));
  const f = Math.pow(10, p);
  return Math.round(value * f) / f;
}

export interface TeachingModel {
  solve: (input: SimKernelInput) => SimKernelOutput;
  step: (input: SimKernelInput) => SimKernelOutput;
  observables: (input: SimKernelInput) => Record<string, number>;
  validate: (params: Record<string, number>) => string[];
  reset: () => Record<string, number>;
}

/**
 * 观测量可携带「默认工况锚点」——取自铜匠课件教学步骤原文中的默认数值
 * （如「默认工况：F = 0.29 N、m = 0.360 kg、a = 0.81 m/s²」），
 * 用于把近似模型在默认参数下标定回与教材/课件一致的量级。
 */
export interface TeachingObservable extends SimObservable {
  anchor?: number;
  anchorSource?: string;
}

export function buildTeachingModel(params: SimParam[], observables: TeachingObservable[]): TeachingModel {
  const quantityByKey = new Map<string, Quantity>(
    params.map((p) => [p.key, inferQuantity({ label: p.label, unit: p.unit, key: p.key })]),
  );
  const quantityByObservable = new Map<string, Quantity>(
    observables.map((o) => [o.key, inferQuantity({ label: o.label, unit: o.unit, key: o.key })]),
  );

  // 反向索引：观测 ← 影响它的参数（来自 params[].affects）
  const affectingByObservable = new Map<string, string[]>();
  for (const p of params) {
    for (const key of p.affects || []) {
      const list = affectingByObservable.get(key) || [];
      list.push(p.key);
      affectingByObservable.set(key, list);
    }
  }

  const defaultParams = (): Record<string, number> => {
    const out: Record<string, number> = {};
    for (const p of params) out[p.key] = p.default;
    return out;
  };

  /** 影响参数的归一化偏差均值（用于把锚点值随参数变化线性外推） */
  const meanDeltaOf = (obsKey: string, merged: Record<string, number>): number => {
    const linked = affectingByObservable.get(obsKey) || [];
    const pool = linked.length > 0 ? params.filter((p) => linked.includes(p.key)) : params;
    const deltas = pool.map((p) => {
      const span = p.max - p.min;
      if (!(span > 0)) return 0;
      const v = merged[p.key];
      if (!Number.isFinite(v)) return 0;
      return (v - p.default) / span;
    });
    return deltas.length > 0 ? deltas.reduce((a, b) => a + b, 0) / deltas.length : 0;
  };

  interface RawEntry {
    value: number;
    formula: string;
    /** 是否命中教材定量关系（false 表示退化为影响参数平均） */
    matched: boolean;
  }

  /** 计算原始值（未锚点标定） */
  const computeRaw = (merged: Record<string, number>): Map<string, RawEntry> => {
    const bag: Bag = new Map();
    for (const [key, value] of Object.entries(merged)) {
      if (!Number.isFinite(value)) continue;
      const q = quantityByKey.get(key) ?? 'unknown';
      if (q === 'unknown') continue;
      if (!bag.has(q)) bag.set(q, value);
    }

    // 参数未覆盖的物理量，用教材默认工况锚点补齐（随影响参数线性外推）
    for (const obs of observables) {
      const q = quantityByObservable.get(obs.key) ?? 'unknown';
      if (q === 'unknown' || bag.has(q)) continue;
      const anchor = obs.anchor;
      if (anchor === undefined || !Number.isFinite(anchor)) continue;
      bag.set(q, anchor * (1 + meanDeltaOf(obs.key, merged)));
    }

    const out = new Map<string, RawEntry>();
    for (const obs of observables) {
      const target = quantityByObservable.get(obs.key) ?? 'unknown';
      const hit = target === 'unknown' ? undefined : relation(target, bag);
      if (hit) {
        out.set(obs.key, { value: hit.value, formula: hit.formula, matched: true });
        continue;
      }
      // 退化：影响参数等权平均（明确标注为近似）
      const linked = affectingByObservable.get(obs.key) || [];
      const pool = linked.length > 0 ? params.filter((p) => linked.includes(p.key)) : params;
      const valuesPool = pool.map((p) => merged[p.key]).filter((v) => Number.isFinite(v));
      if (valuesPool.length > 0) {
        const mean = valuesPool.reduce((a, b) => a + b, 0) / valuesPool.length;
        out.set(obs.key, { value: mean, formula: '近似：影响参数等权平均', matched: false });
      } else {
        out.set(obs.key, { value: 0, formula: '', matched: false });
      }
    }
    return out;
  };

  const compute = (rawParams: Record<string, number>): { values: Record<string, number | string>; warnings: string[] } => {
    const merged: Record<string, number> = { ...defaultParams(), ...rawParams };
    const current = computeRaw(merged);
    const baseline = computeRaw(defaultParams());

    const values: Record<string, number | string> = {};
    const warnings: string[] = [];

    for (const obs of observables) {
      const cur = current.get(obs.key);
      const base = baseline.get(obs.key);
      let value = cur ? cur.value : 0;
      const anchor = obs.anchor;
      const anchorTag = obs.anchorSource ? `（来源：${obs.anchorSource}）` : '';

      if (anchor !== undefined && Number.isFinite(anchor)) {
        if (cur && base && cur.matched && base.matched && base.value !== 0) {
          // 命中教材关系：按默认工况做比例标定，默认参数下精确等于锚点
          value = anchor * (cur.value / base.value);
          warnings.push(
            `观测量「${obs.label}」按默认工况锚点 ${anchor}${anchorTag}标定，关系式 ${cur.formula}。`,
          );
        } else {
          // 退化情形：以锚点为基准，按影响参数的归一化偏差线性调整
          value = anchor * (1 + meanDeltaOf(obs.key, merged));
          warnings.push(
            `观测量「${obs.label}」未匹配到教材定量关系，按默认工况锚点 ${anchor}${anchorTag}标定，采用影响参数归一化偏差近似。`,
          );
        }
      } else if (cur && !cur.matched) {
        if (cur.formula) {
          warnings.push(`观测量「${obs.label}」未匹配到教材定量关系，采用影响参数等权平均近似（公式：${cur.formula}）。`);
        } else {
          warnings.push(`观测量「${obs.label}」缺少可用参数，当前输出 0。`);
        }
      }

      values[obs.key] = round(value, obs.precision);
    }

    return { values, warnings };
  };

  const buildOutput = (input: SimKernelInput): SimKernelOutput => {
    const { values, warnings } = compute(input.params || {});
    const time = input.time ?? 0;
    const state = { ...(input.state || {}), params: { ...defaultParams(), ...(input.params || {}) }, time };
    return {
      observables: values,
      state,
      events: [],
      warnings,
    };
  };

  return {
    solve: buildOutput,
    step: buildOutput,
    observables: (input) => {
      const raw = buildOutput(input).observables;
      const out: Record<string, number> = {};
      for (const [k, v] of Object.entries(raw)) {
        const n = typeof v === 'number' ? v : Number(v);
        out[k] = Number.isFinite(n) ? n : 0;
      }
      return out;
    },
    validate: (rawParams: Record<string, number>) => {
      const errors: string[] = [];
      for (const p of params) {
        const v = rawParams?.[p.key];
        if (v === undefined || v === null) {
          errors.push(`缺少参数「${p.label}」（${p.key}）`);
          continue;
        }
        if (!Number.isFinite(v)) {
          errors.push(`参数「${p.label}」（${p.key}）不是有效数值`);
          continue;
        }
        if (v < p.min || v > p.max) {
          errors.push(`参数「${p.label}」（${p.key}）=${v} 超出范围 [${p.min}, ${p.max}]`);
        }
      }
      const known = new Set(params.map((p) => p.key));
      for (const key of Object.keys(rawParams || {})) {
        if (!known.has(key)) errors.push(`未知参数「${key}」`);
      }
      return errors;
    },
    reset: defaultParams,
  };
}

export const __testing = { relation, quantityOf };