/**
 * 课件规格 · exponential-growth（指数函数及其性质）
 * ---------------------------------------------------------------------------
 * 教材：人教版 数学（知识库 knowledge-points/exponential-growth）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const exponentialGrowthSpec: CourseSpec = {
  id: 'exponential-growth',
  title: '指数函数及其性质',
  observables: {
    growth: {
      expr: "base > 1 ? 1 : (base < 1 ? -1 : 0)",
      label: '增减性',
      unit: '',
      desc: 'a>1 增，0<a<1 减',
      precision: 0,
    },
    yAtOne: {
      expr: "base",
      label: 'x=1 时的值',
      unit: '',
      desc: 'a',
      precision: 3,
    },
    yValue: {
      expr: "base^x",
      label: 'f(x)',
      unit: '',
      desc: 'a^x',
      formula: 'f(x) = a^x',
      precision: 3,
    },
  },
};
