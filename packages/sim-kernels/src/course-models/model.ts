/**
 * 由 CourseSpec 生成可运行的仿真模型（与 buildTeachingModel 同构）。
 * ---------------------------------------------------------------------------
 * 求解流程：
 *   1. 合并默认参数与调用方参数；
 *   2. 按 observables 的声明顺序求值，后者可引用前者；
 *   3. 触发阈值事件；
 *   4. 输出 warnings（含教材公式口径，便于溯源）。
 */

import type { SimParam, SimObservable } from '@courseware/core/types';
import { evaluate, evaluateNumber, type ExprValue } from './expr';
import type { CourseSpec } from './spec';

export interface CourseModelEvent {
  type: 'critical' | 'phase_change' | 'threshold' | 'custom';
  key: string;
  message: string;
  value: number;
  threshold?: number;
}

export interface CourseModelOutput {
  observables: Record<string, number | string>;
  state?: Record<string, unknown>;
  events?: CourseModelEvent[];
  warnings?: string[];
}

export interface CourseModelBundle {
  solve: (input: { params: Record<string, number>; time?: number; dt?: number; state?: Record<string, unknown> }) => CourseModelOutput;
  step: (input: { params: Record<string, number>; time?: number; dt?: number; state?: Record<string, unknown> }) => CourseModelOutput;
  observables: (input: { params: Record<string, number>; time?: number; dt?: number; state?: Record<string, unknown> }) => Record<string, number>;
  validate: (params: Record<string, number>) => string[];
  reset: () => Record<string, unknown>;
  /** 规格引用的观测量（供生成器补全 schema） */
  spec: CourseSpec;
}

export function buildCourseModel(
  spec: CourseSpec,
  params: SimParam[],
  observables: SimObservable[],
): CourseModelBundle {
  const defaults: Record<string, number> = {};
  for (const p of params) defaults[p.key] = p.default;

  const observableKeys = new Set(observables.map((o) => o.key));

  function run(input: {
    params: Record<string, number>;
    time?: number;
    dt?: number;
    state?: Record<string, unknown>;
  }): CourseModelOutput {
    const merged: Record<string, number> = { ...defaults, ...(input.params || {}) };
    const vars: Record<string, ExprValue | number[]> = {
      ...merged,
      time: input.time ?? 0,
    };
    if (spec.constants) for (const [k, v] of Object.entries(spec.constants)) vars[k] = v;
    if (spec.tables) for (const [k, v] of Object.entries(spec.tables)) vars[k] = v;

    const out: Record<string, number | string> = {};
    const warnings: string[] = [...(spec.warnings || [])];

    for (const [key, def] of Object.entries(spec.observables)) {
      // 所有声明的观测量都要按序求值并写入 vars——其中未在 schema 暴露的量
      // （约定以 h_ 开头的隐藏中间量）是其它暴露量的依赖，必须参与计算，
      // 否则依赖它们的暴露量会因变量缺失而静默算成 0。
      const raw = evaluate(def.expr, { vars });
      const value: number | string = typeof raw === 'boolean' ? (raw ? 1 : 0) : raw;
      vars[key] = value;
      // 只有 schema 里声明（对学生暴露）的观测量才进入输出。
      if (!observableKeys.has(key)) continue;
      out[key] = value;
      if (def.formula) {
        warnings.push(`${def.label || key}：按 ${def.formula} 计算`);
      }
    }

    const events: CourseModelEvent[] = [];
    for (const ev of spec.events || []) {
      const value = evaluateNumber(ev.expr, { vars });
      const hit = ev.gte === false ? value <= ev.threshold : value >= ev.threshold;
      if (hit) {
        events.push({
          type: ev.type,
          key: ev.key,
          message: ev.message,
          value,
          threshold: ev.threshold,
        });
      }
    }

    return {
      observables: out,
      state: { ...(input.state || {}), params: merged },
      events,
      warnings,
    };
  }

  return {
    spec,
    solve: run,
    step: run,
    observables: (input) => {
      const out = run(input).observables;
      const numeric: Record<string, number> = {};
      for (const [k, v] of Object.entries(out)) {
        if (typeof v === 'number' && Number.isFinite(v)) numeric[k] = v;
      }
      return numeric;
    },
    validate: (input: Record<string, number>) => {
      const errors: string[] = [];
      for (const p of params) {
        const v = input?.[p.key];
        if (v === undefined) continue;
        if (!Number.isFinite(v)) {
          errors.push(`参数「${p.label || p.key}」不是有效数值`);
          continue;
        }
        if (v < p.min || v > p.max) {
          errors.push(`参数「${p.label || p.key}」= ${v} 超出范围 [${p.min}, ${p.max}]`);
        }
      }
      return errors;
    },
    reset: () => ({ ...defaults }),
  };
}
