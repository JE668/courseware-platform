/**
 * 课件规格 · photoelectric-step（光电效应）
 * ---------------------------------------------------------------------------
 * 教材：人教版物理选择性必修第三册 第四章第 2 节「光电效应」p.71–77
 * 公式原文：E_k = hν − W₀
 * 公式原文：U_c = (h/e)ν − W₀/e
 * 公式原文：½mₑv_c² = eU_c
 * 公式原文：ν_c = W₀ / h
 * 公式原文：I_s ∝ P（ν 不变时饱和光电流与光强成正比）
 *
 * 本文件由 scripts/gen-spec-files.ts 从 packages/sim-kernels/src/course-models/cards/physics.json 生成；
 * 修改请改卡片后重新生成。
 */

import type { CourseSpec } from '../../spec';

export const photoelectricStepSpec: CourseSpec = {
  id: "photoelectric-step",
  title: "光电效应",
  constants: {
    EV_NM: 1240,
    W_NA: 2.28,
    W_RB: 2.125,
    KTE: 0.05,
  },
  observables: {
    U: {
      expr: "pol==1 ? -Umag : Umag",
      label: "电压 U",
      unit: "V",
      desc: "测量口径：V · 电压表；默认工况锚点 0",
      formula: "U 为阳极相对阴极的电势差（反向时取负）",
      precision: 3,
    },
    Isat: {
      expr: "(P==1 ? 2.935 : 1.468)*(real==1 ? 1.02 : 1)",
      label: "饱和 Isat",
      unit: "μA",
      desc: "饱和光电流（课件标定 2.935 μA）",
      formula: "I_s ∝ P",
      precision: 3,
    },
    Uc: {
      expr: "EV_NM/(lambda==1 ? 404.7 : 365) - (metal==1 ? W_RB : W_NA)",
      label: "遏止 Uc",
      unit: "V",
      desc: "测量口径：V · 停零点",
      formula: "U_c = hν/e − W₀/e",
      precision: 3,
    },
    I: {
      expr: "light==0 ? 0 : (Uc<=0 ? 0 : max(0, Isat*(U>=0 ? 0.1+0.9*(1-exp(-U/KTE)) : 0.1-0.9*(1-exp(U/KTE)))))",
      label: "光电流 I",
      unit: "mA",
      desc: "光电流 I（课件标定 0.294 mA；ν < ν_c 时为 0）",
      formula: "I = I_s·f(U)，U ≤ −U_c 时截止",
      precision: 3,
    },
  },
  events: [
    {
      key: "cutoff",
      expr: "U<0 && U<=-Uc ? 1 : 0",
      threshold: 1,
      type: "critical",
      message: "反向电压达到遏止电压，光电流截止",
    },
  ],
  warnings: [
    "逸出功取课件标定：钠 W₀ = 2.28 eV（365.0 nm 时 U_c = 1.12 V）、铷 W₀ = 2.125 eV",
    "真实器材档按课件标定把饱和光电流放大 1.02 倍（2.935 → 2.994 μA）",
  ],
};
