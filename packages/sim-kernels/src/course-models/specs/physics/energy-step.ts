/**
 * 课件规格 · energy-step（实验：验证机械能守恒定律）
 * ---------------------------------------------------------------------------
 * 教材：人教版物理必修第二册 第八章第五节「实验：验证机械能守恒定律」印刷页 p.95–98
 * 公式原文：ΔEp = mgh_B，ΔEk = ½mv_B²
 * 公式原文：T = 0.02 s（50 Hz）
 * 公式原文：v_B = (h_C − h_A)/(2T)
 * 公式原文：½v² = k·h，k = Σ(h·½v²)/Σh²
 * 公式原文：k = g − f/m（真实器材含阻力）
 *
 * 本文件由 scripts/gen-spec-files.ts 从 packages/sim-kernels/src/course-models/cards/physics.json 生成；
 * 修改请改卡片后重新生成。
 */

import type { CourseSpec } from '../../spec';

export const energyStepSpec: CourseSpec = {
  id: "energy-step",
  title: "实验：验证机械能守恒定律",
  constants: {
    G: 9.8,
  },
  tables: {
    MASS: [0.5, 0.2],
  },
  observables: {
    h: {
      expr: "spot==1 ? 0.196 : 0.246",
      label: "h_B 高度",
      unit: "m",
      desc: "测量口径：刻度尺",
      formula: "h_B = 0.196 m（课件标定）",
      precision: 3,
    },
    v: {
      expr: "sqrt(2*G*h)",
      label: "B 点速度 v",
      unit: "m/s",
      desc: "主观测量：B 点速度 v；默认工况锚点 1.96",
      formula: "v_B = √(2gh_B)",
      precision: 3,
    },
    dEp: {
      expr: "MASS[mass]*G*h",
      label: "ΔEp",
      unit: "mg",
      desc: "测量口径：mgh_B；默认工况锚点 0.3842",
      formula: "ΔEp = mgh_B",
      precision: 3,
    },
    dEk: {
      expr: "0.5*MASS[mass]*v*v",
      label: "ΔEk",
      unit: "无量纲",
      desc: "测量口径：½mv_B²；默认工况锚点 0.3842",
      formula: "ΔEk = ½mv_B²",
      precision: 3,
    },
    slope: {
      expr: "G*(mode==1 ? 0.98 : 1)",
      label: "k 斜率",
      unit: "无量纲",
      desc: "½v²–h 图像斜率，理想器材 k = g",
      formula: "k = Σ(h·½v²)/Σh²",
      precision: 3,
    },
  },
  events: [
    {
      key: "pass",
      expr: "abs(slope/G - 1)",
      threshold: 0.02,
      type: "threshold",
      message: "|k/g − 1| ≤ 2 %，机械能守恒得到验证",
      gte: false,
    },
  ],
  warnings: [
    "重物质量按课件标定取 0.2 kg（默认档），另一档 0.5 kg",
    "计时器需接通电源（power 档）；真实器材档按 k = g − f/m 取 f/m = 0.02 g",
  ],
};
