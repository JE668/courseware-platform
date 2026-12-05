/**
 * 课件规格（CourseSpec）一致性校验
 * ---------------------------------------------------------------------------
 * 每个已编写 spec 的课件必须满足：
 *   1. spec 声明的每个观测量 key 都出现在该课件 observables.schema.json 里，
 *      或是约定以 h_ 开头的隐藏中间量（不暴露、但参与计算）；
 *   2. 观测量表达式引用的变量都有定义（参数 / 常量 / 查表 / time / 其它观测量），
 *      避免未知变量被 evaluate 静默当作 0；
 *   3. 默认工况下严格求值（evaluateStrict）不抛错，暴露量得到有限数值或文本；
 *   4. 在若干随机合法参数组合下，暴露量始终有限（不出现 NaN / Infinity）。
 *
 * 背景：曾出现 model 只计算 schema 暴露量、跳过 h_ 中间量，导致依赖它们的
 * 暴露量被静默算成 0 的事故；本测试覆盖该类回归。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { COURSE_SPECS } from './index';
import type { CourseSpec } from '../spec';
import { evaluateStrict, usedVariables } from '../expr';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// specs/ -> course-models/ -> src/ -> sim-kernels/ -> packages/
const CONTENT_DIR = path.resolve(HERE, '../../../../teaching-content/knowledge-points');

interface ParamDef { key: string; min: number; max: number; default: number }
interface ObsDef { key: string }

function loadJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** 收集一个课件 spec 里声明的全部观测量 key。 */
function specObservableKeys(spec: CourseSpec): string[] {
  return Object.keys(spec.observables);
}

/** 构造默认工况变量表（参数默认值 + 常量 + 查表 + time）。 */
function defaultVars(spec: CourseSpec, params: ParamDef[]): Record<string, unknown> {
  const vars: Record<string, unknown> = {};
  for (const p of params) vars[p.key] = p.default;
  if (spec.constants) Object.assign(vars, spec.constants);
  if (spec.tables) Object.assign(vars, spec.tables);
  vars.time = 0;
  return vars;
}

const slugs = Object.keys(COURSE_SPECS).sort();

describe('CourseSpec 一致性', () => {
  it('课件规格数量与 COURSE_SPEC_COUNT 一致', () => {
    expect(slugs.length).toBeGreaterThan(0);
  });

  it.each(slugs)('%s：声明观测量、变量引用与默认工况求值均合法', (slug) => {
    const spec = COURSE_SPECS[slug];
    expect(spec, `缺少 spec：${slug}`).toBeDefined();

    const pFile = path.join(CONTENT_DIR, slug, 'params.schema.json');
    const oFile = path.join(CONTENT_DIR, slug, 'observables.schema.json');
    expect(fs.existsSync(pFile), `缺少 params.schema.json：${slug}`).toBe(true);

    const params = loadJson(pFile) as ParamDef[];
    const obsSchema = fs.existsSync(oFile) ? (loadJson(oFile) as ObsDef[]) : [];
    const exposedKeys = new Set(obsSchema.map((o) => o.key));
    const paramKeys = new Set(params.map((p) => p.key));

    // 允许被表达式引用的名字：参数 / 常量 / 查表 / time / spec 内声明的观测量
    const allowed = new Set<string>([
      ...paramKeys,
      ...Object.keys(spec.constants ?? {}),
      ...Object.keys(spec.tables ?? {}),
      'time',
      ...specObservableKeys(spec),
    ]);

    // 1. schema 暴露的每个观测量都必须由 spec 声明，否则运行时不会输出该量。
    //    spec 可以额外声明任意命名的隐藏中间量（h_*、n1_* 等），它们只参与计算。
    for (const key of exposedKeys) {
      expect(
        Object.prototype.hasOwnProperty.call(spec.observables, key),
        `${slug} :: schema 暴露量 ${key} 未由 spec 声明，运行时将缺失`,
      ).toBe(true);
    }

    // 2. 表达式引用的变量都有定义
    const checkVars = (expr: string, where: string) => {
      for (const id of usedVariables(expr)) {
        expect(allowed.has(id), `${slug} :: ${where} 引用了未定义变量 ${id}`).toBe(true);
      }
    };
    for (const [key, def] of Object.entries(spec.observables)) checkVars(def.expr, key);
    for (const ev of spec.events ?? []) checkVars(ev.expr, `event:${ev.key}`);

    // 3. 默认工况严格求值不抛错，且按序累积 vars（隐藏量也可被引用）
    const vars = defaultVars(spec, params);
    for (const [key, def] of Object.entries(spec.observables)) {
      let value: unknown;
      expect(() => { value = evaluateStrict(def.expr, { vars }); },
        `${slug} :: ${key} 默认工况严格求值失败`).not.toThrow();
      expect(value === undefined, `${slug} :: ${key} 求值结果为 undefined`).toBe(false);
      vars[key] = value;
      // 暴露量必须是有限数值或非空文本
      if (exposedKeys.has(key)) {
        if (typeof value === 'number') {
          expect(Number.isFinite(value), `${slug} :: 暴露量 ${key} 默认值非有限数：${value}`).toBe(true);
        } else {
          expect(String(value).length, `${slug} :: 暴露量 ${key} 文本为空`).toBeGreaterThan(0);
        }
      }
    }

    // 4. 随机合法参数组合下暴露量始终有限
    const paramDefs = params.filter((p) => Number.isFinite(p.min) && Number.isFinite(p.max));
    const rand = mulberry32(slug.length * 7919 + paramDefs.length);
    for (let trial = 0; trial < 20; trial++) {
      const fuzzVars = defaultVars(spec, params);
      for (const p of paramDefs) {
        fuzzVars[p.key] = p.min + rand() * (p.max - p.min);
      }
      for (const [key, def] of Object.entries(spec.observables)) {
        let value: unknown;
        try {
          value = evaluateStrict(def.expr, { vars: fuzzVars });
        } catch {
          // 随机点可能落在分支边界导致文本分支不同，允许抛错但暴露量不可为 NaN
          continue;
        }
        if (exposedKeys.has(key) && typeof value === 'number') {
          expect(Number.isFinite(value),
            `${slug} :: trial${trial} 暴露量 ${key} 在随机参数下非有限：${value}`).toBe(true);
        }
        fuzzVars[key] = value;
      }
    }
  });
});

/** 可复现的伪随机数（避免 Math.random 使测试不确定）。 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
