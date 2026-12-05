/**
 * 课件规格 · emf-step（测电源电动势和内阻）
 * ---------------------------------------------------------------------------
 * 教材：人教版物理必修第三册 第十二章第三节「实验：测量电源的电动势和内阻」印刷页 p.89–92
 * 公式原文：E = U + Ir（教材式 1，p.89）
 * 公式原文：I = E /(R + r)
 * 公式原文：U = E − Ir
 * 公式原文：r = (U₁ − U₂)/(I₂ − I₁)
 * 公式原文：E测 = E·k、r测 = r·k（k = R_V/(R_V + r)）
 *
 * 本文件由 scripts/gen-spec-files.ts 从 packages/sim-kernels/src/course-models/cards/physics.json 生成；
 * 修改请改卡片后重新生成。
 */

import type { CourseSpec } from '../../spec';

export const emfStepSpec: CourseSpec = {
  id: "emf-step",
  title: "测电源电动势和内阻",
  constants: {
    E: 1.5,
    R_IN: 0.6,
    RA: 0.5,
    RV: 3000,
  },
  observables: {
    I: {
      expr: "closed==1 ? E/(R + R_IN + (real==1&&alt==1 ? RA : 0)) : 0",
      label: "电流 I",
      unit: "A",
      desc: "测量口径：电流表读数；默认工况锚点 0",
      formula: "I = E /(R + r)",
      precision: 3,
    },
    U: {
      expr: "closed==1 ? I*R : 0",
      label: "U",
      unit: "V",
      desc: "主观测量：U；默认工况锚点 0",
      formula: "U = E − Ir",
      precision: 3,
    },
    Rnow: {
      expr: "R",
      label: "接入电阻 R",
      unit: "Ω",
      desc: "滑动变阻器接入电路的阻值",
      formula: "R 由滑片位置决定",
      precision: 3,
    },
    n: {
      expr: "closed==1 ? 5 : 0",
      label: "已记录组数",
      unit: "无量纲",
      desc: "本课需要记录 5 组 (R, I, U) 数据",
      formula: "5 组：R 20.0 → 2.0 Ω",
      precision: 3,
    },
  },
  events: [
    {
      key: "enough",
      expr: "n",
      threshold: 5,
      type: "threshold",
      message: "已记录 5 组数据，可作图求 E 与 r",
    },
  ],
  warnings: [
    "真值取课件标定 E = 1.50 V、r = 0.60 Ω；真实电表档按安培表内阻 R_A = 0.5 Ω 计入",
    "考核判据：n ≥ 5，|E测 − 1.50| ≤ 0.01 V，|r测 − 0.60| ≤ 0.02 Ω",
  ],
};
