/**
 * 课件规格 · hou-soda-step（侯氏制碱法：纯碱的生产）
 * ---------------------------------------------------------------------------
 * 教材：人教版 必修第一册 第二章第一节「钠及其化合物」（p.34）
 *
 * 公式原文（铜匠 steps[].eq / eqCal）：
 *   NaCl + NH₃ + CO₂ + H₂O → NaHCO₃↓ + NH₄Cl
 *   2NaHCO₃ —(煅烧)→ Na₂CO₃ + H₂O + CO₂↑
 *   NaHCO₃ 溶解度随温度变化（20 ℃ 时 9.6 g/100 g 水，30 ℃ 时 11.1）
 *
 * 标定原文：
 *   参考工况 Tc 30 / Tk 200 / Tl 10 / 吸氨 + 循环 → 24.0 t/h、析出 32.6 %、分解 100 %、结晶 44.0 %
 *   关吸氨 → 析出率 2.0 %、产量 0.14 t/h
 *   Tc 45 → 溶解度 13.5、析出率 21.1 %、产量 20.5 t/h
 *   Tk 120 → 分解率 33.3 %、产量 8.00 t/h；Tk 100 → 产量 0
 *   Tl 15 且开 CO₂ 回收 → 结晶率 15.4 %、供给覆盖率 30 %、产量 17.3 t/h
 *   达标：纯碱 ≥ 22 t/h（碳化 25~40、煅烧 160~230、冷析 ≤ 15、吸氨与循环都开）
 *
 * 建模说明：
 *   1. 析出率由 NaHCO₃ 溶解度换算：溶解度按 Tc 分段线性（S ≤ 30 / S > 30）。
 *   2. 分解率由煅烧温度决定：≥ 160 ℃ 完全分解，100~160 ℃ 线性，≤ 100 ℃ 不分解。
 *   3. 结晶率由冷析温度决定：44 % − 5.72·(Tl − 10)。
 *   4. 产量 = 24 t/h × 分解率 × f(析出率) × f(结晶率) × f(CO₂ 供给)。
 */
import type { CourseSpec } from '../../spec';

/** NaHCO₃ 溶解度（g/100 g 水）随碳化温度变化 */
const SOLUBILITY = '(Tc<=30 ? 8.1+0.15*(Tc-10) : 11.1+0.16*(Tc-30))';
/** 析出率（%）：由溶解度换算，中断吸氨时只剩 2.0 % */
const ETA_PRE = '(amm==0 ? 2.0 : (Tc>=30 ? 32.6-0.7667*(Tc-30) : 44.6-0.6*(Tc-10)))';
/** 分解率（%）：煅烧温度决定 */
const ETA_CALC = '(Tk>=320 ? 0 : (Tk>=160 ? 100 : (Tk<=100 ? 0 : (Tk-100)/60*100)))';
/** 结晶率（%）：冷析温度决定 */
const ETA_CRY = 'max(0, 44-5.72*(Tl-10))';

export const houSodaStepSpec: CourseSpec = {
  id: 'hou-soda-step',
  title: '侯氏制碱法：纯碱的生产',
  constants: {
    RATE_REF: 24,
    ETA_PRE_REF: 32.6,
    ETA_CRY_REF: 44,
    COVERAGE_ON: 62,
    COVERAGE_OFF: 30,
  },
  observables: {
    rate: {
      expr: `(amm==0 ? 0.14 : RATE_REF*(${ETA_CALC}/100)*(0.57+0.43*(${ETA_PRE})/ETA_PRE_REF)*(0.57+0.43*(${ETA_CRY})/ETA_CRY_REF)*(cyc==1 ? 1 : COVERAGE_OFF/COVERAGE_ON))`,
      label: '纯碱产量',
      unit: 't/h',
      desc: '侯氏制碱法的纯碱（Na₂CO₃）产量',
      formula: 'rate = 24 × (分解率/100) × f(析出率) × f(结晶率) × f(CO₂ 供给)',
      precision: 3,
    },
    etaPre: {
      expr: ETA_PRE,
      label: '析出率',
      unit: '%',
      desc: 'NaHCO₃ 从饱和溶液中析出的比例，由碳化温度与吸氨决定',
      formula: '析出率 ∝ (18 − S(NaHCO₃))；S = 8.1+0.15(Tc−10)（Tc ≤ 30）/ 11.1+0.16(Tc−30)（Tc > 30）',
      precision: 3,
    },
    etaCalc: {
      expr: ETA_CALC,
      label: '分解率',
      unit: '%',
      desc: 'NaHCO₃ 煅烧成 Na₂CO₃ 的比例',
      formula: '分解率：Tk ≥ 160 ℃ → 100 %；100 ℃ < Tk < 160 ℃ → (Tk−100)/60×100 %；Tk ≤ 100 ℃ → 0',
      precision: 3,
    },
    etaCry: {
      expr: ETA_CRY,
      label: '结晶率',
      unit: '%',
      desc: '冷析结晶时的析出比例，由冷析温度决定',
      formula: '结晶率 = 44 − 5.72×(Tl − 10)',
      precision: 3,
    },
  },
  events: [
    {
      key: 'targetHit',
      expr: '(rate>=22)*(amm==1)*(cyc==1)*(Tc>=25)*(Tc<=40)*(Tk>=160)*(Tk<=230)*(Tl<=15)',
      threshold: 1,
      type: 'threshold',
      message: '考核达标：纯碱 ≥ 22 t/h（碳化 25~40 ℃、煅烧 160~230 ℃、冷析 ≤ 15 ℃，吸氨与循环都开），保持 15 s',
    },
    {
      key: 'noAmmonia',
      expr: 'amm==0',
      threshold: 1,
      type: 'critical',
      message: '中断吸氨：析出率掉到 2.0 %，产量 0.14 t/h',
    },
    {
      key: 'noCO2Recycle',
      expr: 'cyc==0',
      threshold: 1,
      type: 'phase_change',
      message: 'CO₂ 循环关闭：供给覆盖率 62 % → 30 %，产量同步下降',
    },
    {
      key: 'lowCalcination',
      expr: '(Tk<160)*(amm==1)',
      threshold: 1,
      type: 'phase_change',
      message: '煅烧温度不足：分解率低于 100 %，产量按比例下降（120 ℃ → 8.00 t/h）',
    },
    {
      key: 'hotCarbonation',
      expr: '(Tc>40)*(amm==1)',
      threshold: 1,
      type: 'phase_change',
      message: '碳化温度偏高：NaHCO₃ 溶解度上升 → 析出率下降（45 ℃ → 21.1 %）',
    },
  ],
  warnings: [
    '默认工况：Tc = 30 ℃、Tk = 200 ℃、Tl = 10 ℃、吸氨开、CO₂ 循环开 → 产量 24.0 t/h、析出率 32.6 %、分解率 100 %、结晶率 44.0 %。',
    '单位口径：纯碱产量单位是 t/h（observables.schema.json 原标「无量纲」），析出 / 分解 / 结晶率单位都是 %。',
    '参考工况下 NaHCO₃ 溶解度 S = 11.1 g/100 g 水；20 ℃ 时 S = 9.6、45 ℃ 时 S = 13.5。',
    'CO₂ 供给覆盖率：循环开 62 %、循环关 30 %，产量按该比例折减（教材只给覆盖率，产量系数属建模假设）。',
    'Tc = 45 ℃ 时模型给 20.4 t/h（教材 20.5 t/h），差异来自析出率–溶解度的一次拟合。',
  ],
};