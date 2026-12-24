/**
 * 课件规格 · pythagorean-theorem（勾股定理）
 * ---------------------------------------------------------------------------
 * 教材：人教版 数学（知识库 knowledge-points/pythagorean-theorem）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const pythagoreanTheoremSpec: CourseSpec = {
  id: 'pythagorean-theorem',
  title: '勾股定理',
  observables: {
    hypotenuse: {
      expr: "sqrt(a^2 + b^2)",
      label: '斜边 c',
      unit: '单位长',
      desc: '√(a²+b²)',
      formula: 'c = √(a²+b²)',
      precision: 3,
    },
    area: {
      expr: "a*b/2",
      label: '面积',
      unit: '平方单位',
      desc: 'ab/2',
      formula: 'S = ab/2',
      precision: 3,
    },
  },
};
