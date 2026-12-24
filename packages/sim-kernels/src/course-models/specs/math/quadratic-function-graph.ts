/**
 * 课件规格 · quadratic-function-graph（二次函数图像）
 * ---------------------------------------------------------------------------
 * 教材：人教版 数学（知识库 knowledge-points/quadratic-function-graph）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const quadraticFunctionGraphSpec: CourseSpec = {
  id: 'quadratic-function-graph',
  title: '二次函数图像',
  observables: {
    opening: {
      expr: "a > 0 ? 1 : (a < 0 ? -1 : 0)",
      label: '开口方向',
      unit: '',
      desc: 'a>0 向上，a<0 向下',
      precision: 0,
    },
    vertexX: {
      expr: "a == 0 ? 0 : -b/(2*a)",
      label: '顶点横坐标',
      unit: '',
      desc: '-b/2a',
      formula: 'x = -b/2a',
      precision: 3,
    },
    vertexY: {
      expr: "a == 0 ? c : c - b*b/(4*a)",
      label: '顶点纵坐标',
      unit: '',
      desc: '顶点值',
      formula: 'y = (4ac-b²)/4a',
      precision: 3,
    },
    axisX: {
      expr: "a == 0 ? 0 : -b/(2*a)",
      label: '对称轴',
      unit: '',
      desc: 'x = -b/2a',
      formula: 'x = -b/2a',
      precision: 3,
    },
  },
};
