/**
 * 课件规格 · self-induction-step（自感与涡流）
 * ---------------------------------------------------------------------------
 * 教材：人教版物理选择性必修第二册 第二章第 3–4 节「自感、涡流、电磁阻尼和电磁驱动」
 * 公式原文：E = L·ΔI/Δt
 * 公式原文：i_L(t) = I∞(1 − e^(−t/τ))
 * 公式原文：i_灯(0⁺) = −I_L0 = −U/R_L
 * 公式原文：i_灯(t) = −I_L0·e^(−t/τ)
 * 公式原文：ρ = R_灯 / R_L（1 < ρ ≤ 2）
 *
 * 本文件由 scripts/gen-spec-files.ts 从 packages/sim-kernels/src/course-models/cards/physics.json 生成；
 * 修改请改卡片后重新生成。
 */

import type { CourseSpec } from '../../spec';

export const selfInductionStepSpec: CourseSpec = {
  id: "self-induction-step",
  title: "自感与涡流",
  constants: {
    L_A: 0.5,
    L_B: 2,
    RL_A: 2,
    RL_B: 6,
    R_LAMP: 12,
    K_DAMP: 3,
  },
  observables: {
    iL: {
      expr: "closed==1 ? (U/(R1 + (R==1 ? 6 : 0) + (coil==1 ? RL_B : RL_A) + R_LAMP))*(1-exp(-time/((coil==1 ? L_B : L_A)/(R1 + (R==1 ? 6 : 0) + (coil==1 ? RL_B : RL_A) + R_LAMP)))) : 0",
      label: "线圈电流",
      unit: "A",
      desc: "主观测量：线圈电流",
      formula: "i_L(t) = I∞(1 − e^(−t/τ))",
      precision: 3,
    },
    iBulb: {
      expr: "closed==1 ? -(U/(coil==1 ? RL_B : RL_A))*exp(-time/((coil==1 ? L_B : L_A)/(R1 + (R==1 ? 6 : 0) + (coil==1 ? RL_B : RL_A) + R_LAMP))/(damp==1 ? K_DAMP : 1)) : 0",
      label: "灯泡电流",
      unit: "A",
      desc: "灯泡电流（开关闭合瞬间方向相反，故为负值）",
      formula: "i_灯(t) = −I_L0·e^(−t/τ)",
      precision: 3,
    },
    bright: {
      expr: "pow(iBulb/(U/(coil==1 ? RL_B : RL_A)),2)*(real==1 ? 0.94 : 1)",
      label: "亮度比",
      unit: "无量纲",
      desc: "灯泡亮度与正常亮度的比值",
      formula: "亮度 ∝ i²",
      precision: 3,
    },
  },
  events: [
    {
      key: "steady",
      expr: "iL",
      threshold: 0.25,
      type: "threshold",
      message: "线圈电流接近稳定值 I∞，自感电动势衰减到 0",
    },
  ],
  warnings: [
    "线圈按课件标定：A（B = 0.5 H / 2.0 Ω）、B（2.0 H / 6.0 Ω，默认档），灯泡 12.0 Ω",
    "铝管（涡流）档按课件设定把衰减时间常数压缩为 1/3；真实器材档亮度比按 0.94 折算",
  ],
};
