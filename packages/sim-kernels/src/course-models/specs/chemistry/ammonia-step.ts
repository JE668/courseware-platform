/**
 * 课件规格 · ammonia-step（氨的制备与性质（含喷泉实验））
 * ---------------------------------------------------------------------------
 * 教材：人教版(2019)·普通高中教科书·化学 必修第二册 第五章第二节「氮及其化合物」三、氨和铵盐（印刷 p.13–15）
 * 公式原文（铜匠 steps[].eq）：
 *   2NH₄Cl + Ca(OH)₂ → CaCl₂ + 2H₂O + 2NH₃↑
 *   NH₃ + HCl = NH₄Cl
 *   M(NH₃) = 17 ＜ 29（空气）
 *   φ = 0.95 × (1 − e^(−t/2.5))
 *   NH₃ + H₂O ⇌ NH₃·H₂O ⇌ NH₄⁺ + OH⁻
 * 标定原文（steps[].eqCal）：加热固体 · 管口略向下倾斜 · 碱石灰干燥 · 向下排空气；
 *   收集 0 → 10 min · 形成阈值 25 %；标准值表：1 min 31.3 %/3.8 cm、2 min 52.3 %/6.3 cm、
 *   5 min 82.1 %/9.9 cm、10 min 93.3 %/11.2 cm；压强差 94.5 kPa（瓶内 101.3 kPa → 6.8 kPa）。
 */

import type { CourseSpec } from '../../spec';

export const ammoniaStepSpec: CourseSpec = {
  id: 'ammonia-step',
  title: '氨的制备与性质（含喷泉实验）',
  constants: {
    /** eq 原文 φ = 0.95 × (1 − e^(−t/2.5)) 的上限 95 % */
    PHI_MAX: 95,
    /** eq 原文 e^(−t/2.5) 的时间常数 2.5 min */
    TAU: 2.5,
    /** 标定：瓶口向上收集时 φ 降到 9.3 %（≈ 93.3 % 的 0.1 倍） */
    COLLECT_UP: 0.1,
    /** 标准值表：φ = 93.3 % 时喷泉高度 11.2 cm */
    H_MAX: 0.112,
    /** 标准值表：φ = 93.3 % 时压强差 94.5 kPa */
    DP_MAX: 94500,
    /** 标准值表参考点 φ = 93.3 % */
    PHI_REF: 93.3,
    /** 标定：形成喷泉的体积分数阈值 25 % */
    PHI_THRESHOLD: 25,
  },
  observables: {
    phi: {
      expr:
        '(heat==1 ? (dry==1 ? (collectDown==1 ? PHI_MAX*(1-exp(-tcol/TAU)) : PHI_MAX*(1-exp(-tcol/TAU))*COLLECT_UP) : 0) : 0)',
      label: '瓶内氨的体积分数 φ',
      unit: '%',
      desc: '主观测量：瓶内氨的体积分数 φ',
      formula: 'φ = 0.95 × (1 − e^(−t/2.5))',
      precision: 3,
    },
    h: {
      expr: 'squirt==1 ? H_MAX*phi/PHI_REF : 0',
      label: '喷泉高度 h',
      unit: 'm',
      desc: '课件读数',
      formula: 'h 随 φ 线性标定：h = 11.2 cm × φ/93.3 %（标准值表 3.8/6.3/9.9/11.2 cm）',
      precision: 3,
    },
    dp: {
      expr: 'squirt==1 ? DP_MAX*phi/PHI_REF : 0',
      label: '压强差 Δp',
      unit: 'Pa',
      desc: '测量口径：示意读数',
      formula: 'Δp = 94.5 kPa × φ/93.3 %（瓶内压强由 101.3 kPa 降到 6.8 kPa）',
      precision: 3,
    },
    phen: {
      expr: "squirt==1 ? (phi>=PHI_THRESHOLD ? '红色' : '无色') : '无色'",
      label: '喷泉液颜色',
      unit: '无量纲',
      desc: '测量口径：教材：变红',
      formula: 'NH₃ + H₂O ⇌ NH₃·H₂O ⇌ NH₄⁺ + OH⁻（氨水显弱碱性，使酚酞溶液变红）',
      precision: 3,
    },
  },
  events: [
    {
      key: 'mouthRisk',
      expr: 'mouthDown==0 ? 1 : 0',
      threshold: 1,
      type: 'critical',
      message: '试管口朝上：药品中的水蒸气在管口冷凝，倒流到灼热管底可能使试管炸裂（教材图5-13 管口略向下）',
    },
    {
      key: 'acidDrying',
      expr: 'dry==0 ? 1 : 0',
      threshold: 1,
      type: 'critical',
      message: '浓硫酸是酸性干燥剂，会把碱性气体 NH₃ 全部吸掉（NH₃ + HCl = NH₄Cl），应改用碱石灰',
    },
    {
      key: 'collectUp',
      expr: 'collectDown==0 ? 1 : 0',
      threshold: 1,
      type: 'critical',
      message: 'M(NH₃) = 17 ＜ 29（空气）：氨比空气轻，瓶口向上会逸散，应改为向下排空气法',
    },
    {
      key: 'fountain',
      expr: 'squirt==1 ? (phi>=PHI_THRESHOLD ? 1 : 0) : 0',
      threshold: 1,
      type: 'phase_change',
      message: 'NH₃ 极易溶于水（1 体积水约溶 700 体积氨），瓶内气体分子数骤减、压强骤降，大气压把水压入烧瓶形成喷泉',
    },
  ],
  warnings: [
    '本课按教材排空气法建模：φ = 0.95 × (1 − e^(−t/2.5))，先快后慢，10 min 接近 95 % 的上限',
    '试管口是否向下只影响「冷凝水倒流」风险条，不改变瓶内氨的体积分数',
  ],
};