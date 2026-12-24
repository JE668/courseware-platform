/**
 * 课件规格 · linear-function（一次函数）
 * ---------------------------------------------------------------------------
 * 教材：人教版 数学（知识库 knowledge-points/linear-function）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const linearFunctionSpec: CourseSpec = {
  id: 'linear-function',
  title: '一次函数',
  observables: {
    slope: {
      expr: "k",
      label: '斜率',
      unit: '',
      desc: 'k',
      precision: 3,
    },
    yIntercept: {
      expr: "b",
      label: 'y 轴截距',
      unit: '',
      desc: 'b',
      precision: 3,
    },
    monotonic: {
      expr: "k > 0 ? 1 : (k < 0 ? -1 : 0)",
      label: '单调性',
      unit: '',
      desc: 'k>0 递增，k<0 递减',
      precision: 0,
    },
  },
};
