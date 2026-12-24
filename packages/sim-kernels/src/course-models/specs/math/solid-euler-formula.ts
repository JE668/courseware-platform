/**
 * 课件规格 · solid-euler-formula（欧拉公式（多面体））
 * ---------------------------------------------------------------------------
 * 教材：人教版 数学（知识库 knowledge-points/solid-euler-formula）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const solidEulerFormulaSpec: CourseSpec = {
  id: 'solid-euler-formula',
  title: '欧拉公式（多面体）',
  observables: {
    vertices: {
      expr: "shape == 0 ? 4 : (shape == 1 ? 8 : (shape == 2 ? 6 : 20))",
      label: '顶点数 V',
      unit: '个',
      desc: '顶点数量',
      precision: 0,
    },
    edges: {
      expr: "shape == 0 ? 6 : (shape == 1 ? 12 : (shape == 2 ? 12 : 30))",
      label: '棱数 E',
      unit: '条',
      desc: '棱的数量',
      precision: 0,
    },
    eulerChar: {
      expr: "vertices - edges + (shape == 0 ? 4 : (shape == 1 ? 6 : (shape == 2 ? 8 : 12)))",
      label: '欧拉示性数 V-E+F',
      unit: '',
      desc: '恒等于 2（凸多面体）',
      formula: 'V - E + F = 2',
      precision: 0,
    },
  },
};
