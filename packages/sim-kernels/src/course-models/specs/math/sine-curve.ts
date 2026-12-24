/**
 * 课件规格 · sine-curve（正弦曲线）
 * ---------------------------------------------------------------------------
 * 教材：人教版 数学（知识库 knowledge-points/sine-curve）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const sineCurveSpec: CourseSpec = {
  id: 'sine-curve',
  title: '正弦曲线',
  observables: {
    amplitude: {
      expr: "A",
      label: '振幅',
      unit: '',
      desc: '波峰到平衡位置的距离',
      precision: 3,
    },
    period: {
      expr: "6.283185307179586/omega",
      label: '周期 T',
      unit: 'rad',
      desc: '2π/ω',
      formula: 'T = 2π/ω',
      precision: 3,
    },
    shiftX: {
      expr: "-phase/omega",
      label: '相位平移',
      unit: 'rad',
      desc: '-φ/ω',
      formula: 'x = -φ/ω',
      precision: 3,
    },
  },
};
