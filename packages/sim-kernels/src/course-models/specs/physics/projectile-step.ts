/**
 * 课件规格 · projectile-step（实验：探究平抛运动的特点）
 * ---------------------------------------------------------------------------
 * 教材：人教版物理必修第二册 第五章第三节「实验：探究平抛运动的特点」印刷页 p.10–13
 * 公式原文：x = v₀t　y = ½gt²
 * 公式原文：t = √(2y/g)
 * 公式原文：Δx = v₀T（恒定）
 * 公式原文：y = (g/2v₀²)x²
 * 公式原文：v₀ = x√(g/2y)
 *
 * 本文件由 scripts/gen-spec-files.ts 从 packages/sim-kernels/src/course-models/cards/physics.json 生成；
 * 修改请改卡片后重新生成。
 */

import type { CourseSpec } from '../../spec';

export const projectileStepSpec: CourseSpec = {
  id: "projectile-step",
  title: "实验：探究平抛运动的特点",
  constants: {
    G: 9.8,
    S3: 0.052336,
    COS3: 0.99863,
  },
  observables: {
    v0: {
      expr: "(h==1 ? 1.0 : 1.5)*(real==1 ? 1.0161 : 1)",
      label: "初速度 v₀",
      unit: "m/s",
      desc: "主观测量：初速度 v₀",
      formula: "v₀ 由刻线位置决定（刻线① 1.00 m/s、刻线② 1.50 m/s）",
      precision: 3,
    },
    x: {
      expr: "v0*(level==1 ? 1 : COS3)*sqrt(2*(board==1 ? 180 : 80)/1000/(level==1 ? G : G*S3))*1000",
      label: "落点位移 x",
      unit: "mm",
      desc: "平抛落点的水平位移",
      formula: "x = v₀√(2y/g)",
      precision: 3,
    },
    dxv: {
      expr: "x/2",
      label: "相邻 Δx",
      unit: "mm",
      desc: "相邻两组落点的水平间距（四档 x 比 1:2:3:4）",
      formula: "Δx = v₀T",
      precision: 3,
    },
    k: {
      expr: "G/(2*v0*v0)*(real==1 ? 1.0304 : 1)",
      label: "轨迹系数 k",
      unit: "m⁻¹",
      desc: "轨迹方程 y = kx² 中的系数 k",
      formula: "k = g/(2v₀²)",
      precision: 3,
    },
  },
  events: [
    {
      key: "uniform",
      expr: "dxv>0 ? 1 : 0",
      threshold: 1,
      type: "phase_change",
      message: "相邻位移相等：平抛运动在水平方向做匀速直线运动",
    },
  ],
  warnings: [
    "落台高度按课件标定：挡板默认档 180 mm（另一档 80 mm），四档标定 x = 95.83 / 191.66 / 287.49 / 383.33 mm",
    "末端上翘 3° 时按 a回 = g·sin3° = 0.5129 m/s² 处理（课件标定）",
  ],
};
