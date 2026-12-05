/**
 * 课件规格 · centripetal-step（探究向心力大小与半径、角速度、质量的关系）
 * ---------------------------------------------------------------------------
 * 教材：人教版物理必修第二册 第六章第二节「实验：探究向心力的特点」印刷页 p.27–29
 * 公式原文：Fn = mω²r（教材 p.28）
 * 公式原文：格数比 = 质量比 × 半径比 × (角速度比)²（p.29 标尺读数口径）
 * 公式原文：Fn = mω²r = mv²/r（p.26 练习第 3 题）
 * 公式原文：格数比_实 = 格数比_标称 ÷ 0.94²（皮带打滑，p.29 实测偏差）
 *
 * 本文件由 scripts/gen-spec-files.ts 从 packages/sim-kernels/src/course-models/cards/physics.json 生成；
 * 修改请改卡片后重新生成。
 */

import type { CourseSpec } from '../../spec';

export const centripetalStepSpec: CourseSpec = {
  id: "centripetal-step",
  title: "探究向心力大小与半径、角速度、质量的关系",
  constants: {
    PI: 3.14159265358979,
  },
  observables: {
    qL: {
      expr: "16*(ballL==1?1:0.5)*(rL==1?1:1.5)*(rpm==1?4:1)",
      label: "左标尺格数",
      unit: "无量纲",
      desc: "测量口径：格",
      formula: "F左 ∝ m左·ω左²·r左（标尺基准：8 格）",
      precision: 3,
    },
    qR: {
      expr: "belt==1 ? 16*(ballR==1?1:0.5)*(rpm==1?4:1)*(gear==1?4:1)*(real==1?0.8836:1) : 0",
      label: "右标尺格数",
      unit: "无量纲",
      desc: "测量口径：格",
      formula: "F右 ∝ m右·ω右²·r右（皮带脱开时右球不转，0 格）",
      precision: 3,
    },
    kR: {
      expr: "qR==0 ? 0 : qL/qR",
      label: "格数比",
      unit: "无量纲",
      desc: "主观测量：格数比",
      formula: "格数比 = 左标尺格数 ÷ 右标尺格数（p.29）",
      precision: 3,
    },
    wL: {
      expr: "2*PI*(rpm==1?120:60)/60*0.04",
      label: "左球线速度 v = ωr",
      unit: "m/s",
      desc: "左球边缘线速度（教材以 rad/s 描述角速度，此处给出 v = ωr，r = 4.0 cm）",
      formula: "v = ωr，ω = 2πn/60",
      precision: 3,
    },
  },
  events: [
    {
      key: "beltOff",
      expr: "belt==1 ? 0 : 1",
      threshold: 1,
      type: "critical",
      message: "皮带脱开：右球不转，右标尺 0 格，格数比无意义",
    },
    {
      key: "aligned",
      expr: "qL==qR ? 1 : 0",
      threshold: 1,
      type: "phase_change",
      message: "四项调齐（同质量、同半径、同角速度），两标尺等高，格数比 = 1.00",
    },
  ],
  warnings: [
    "标尺格数按教材标定反推：等质量、同半径 4.0 cm、60 r/min 时两球各露 8 格；长槽 6.0 cm + 皮带 II 时左 12 格、右 32 格",
    "皮带打滑（真实器材档）按 eqCal 原文除以 0.94²：格数比 0.25 → 0.29",
  ],
};
