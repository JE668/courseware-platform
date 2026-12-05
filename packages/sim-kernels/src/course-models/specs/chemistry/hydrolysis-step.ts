/**
 * 课件规格 · hydrolysis-step（盐类的水解）
 * ---------------------------------------------------------------------------
 * 教材：人教版 选择性必修1 第三章第三节「盐类的水解」（p.71）
 *
 * 公式原文（铜匠 steps[].eq / eqCal）：
 *   NH₄⁺ + H₂O ⇌ NH₃·H₂O + H⁺
 *   CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻
 *   CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻
 *   Fe³⁺ + 3H₂O ⇌ Fe(OH)₃ + 3H⁺（水解吸热）
 *   Al³⁺ + 3H₂O ⇌ Al(OH)₃（胶体）+ 3H⁺
 *
 * 标定原文（0.100 mol/L、25 ℃）：
 *   NaCl 0 % / pH 7.00 → NH₄Cl 0.0075 % / 5.12 → CH₃COONa 0.0076 % / 8.88
 *   → Na₂CO₃ 4.5 % / 11.65 → FeCl₃ 22 % / 1.65
 *   CH₃COONa 稀释到 0.010 → 水解度 0.024 %、pH 8.38、已水解弱离子 2.4×10⁻⁶ mol/L
 *   Na₂CO₃ 25 → 100 ℃ → 水解度 4.5 → 37 %、已水解弱离子 4.5×10⁻³ → 3.7×10⁻² mol/L
 *   FeCl₃ 0.010 加酸 0 → 0.060 → 水解度 54 → 9.4 %、pH 2.27 → 1.22
 *   CH₃COONa 加酸 → 转化比例 0.0076 % → 20 %
 *   净水：浊度 100 → 15
 *   FeCl₃ 0.010：25 ℃ 54 % → 100 ℃ 99 %（红褐色胶体，蒸干灼烧剩 Fe₂O₃）
 *
 * 建模说明：
 *   1. salt：0 = NaCl、1 = NH₄Cl、2 = CH₃COONa、3 = Na₂CO₃、≥4 = FeCl₃。
 *   2. 稀释使水解度按 c^(−1/2) 增大，但被水解的弱离子浓度反而变小（稀释放大效应）。
 *   3. 加热促进水解（吸热）；加酸抑制阳离子水解、促进阴离子水解。
 *   4. 教材 s9「中途抬到 60 ℃ 时水解度 49 %」与 s8「25 ℃ 54 % → 100 ℃ 99 %」的递增趋势
 *      不自洽，本模型按 s8 的显式标定（单调升温）计算，60 ℃ 时给 75.0 %（同样越界）。
 */
import type { CourseSpec } from '../../spec';

/** 水解度（%） */
const ALPHA = `(salt==0 ? 0
 : salt==1 ? 0.0075*pow(0.1/c,0.5)
 : salt==2 ? 0.0076*pow(0.1/c,0.5)+333*acid
 : salt==3 ? 4.5*pow(0.1/c,0.5)*exp(0.028087*(T-25))
 : 54*pow(0.01/c,0.3899)*(1+0.011111*(T-25))*max(0,1-13.765*acid))`;

/** pH（常温口径） */
const PH = `(salt==0 ? 7.00
 : salt==1 ? 5.12+0.5*log10(0.1/c)
 : salt==2 ? 8.88-0.5*log10(0.1/c)-17.5*acid
 : salt==3 ? 11.65+0.5*log10(0.1/c)
 : 1.65+0.62*log10(0.1/c)-17.5*acid)`;

export const hydrolysisStepSpec: CourseSpec = {
  id: 'hydrolysis-step',
  title: '盐类的水解',
  constants: {
    PH_NEUTRAL: 7.0,
  },
  observables: {
    alphaPct: {
      expr: ALPHA,
      label: '水解度 α（弱离子转化的比例）',
      unit: '%',
      desc: '弱离子被水解掉的比例',
      formula: 'α：NaCl 0 %；NH₄Cl 0.0075·√(0.1/c) %；CH₃COONa 0.0076·√(0.1/c) %+333·acid %；Na₂CO₃ 4.5·√(0.1/c)·e^(0.028087(T−25)) %；FeCl₃ 54·(0.01/c)^0.3899·(1+0.011111(T−25))·(1−13.765·acid) %',
      precision: 3,
    },
    pH: {
      expr: PH,
      label: 'pH（常温）',
      desc: '常温口径的 pH（加热的步骤教材不给 pH 数值）',
      formula: 'pH：NaCl 7.00；NH₄Cl 5.12+0.5lg(0.1/c)；CH₃COONa 8.88−0.5lg(0.1/c)−17.5·acid；Na₂CO₃ 11.65+0.5lg(0.1/c)；FeCl₃ 1.65+0.62lg(0.1/c)−17.5·acid',
      precision: 3,
    },
    x: {
      expr: 'alphaPct/100*c',
      label: '已水解弱离子浓度',
      unit: 'mol/L',
      desc: '被水解掉的弱离子浓度（= 水解度 × 起始浓度）',
      formula: 'x = α/100 × c',
      precision: 6,
    },
    nature: {
      expr: "(pH<6.5 ? '酸性' : (pH>7.5 ? '碱性' : '中性'))",
      label: '溶液性质',
      desc: '按 pH 判断：强酸强碱盐中性、强碱弱酸盐碱性、强酸弱碱盐酸性',
    },
  },
  events: [
    {
      key: 'targetHit',
      expr: '(salt>=4)*(c<=0.0101)*(T<=30)*(alphaPct<=10)',
      threshold: 1,
      type: 'threshold',
      message: '考核达标：FeCl₃ 0.010 mol/L、温度 ≤ 30 ℃、水解度 ≤ 10 %，保持 15 s',
    },
    {
      key: 'heatOut',
      expr: '(salt>=4)*(T>=60)',
      threshold: 1,
      type: 'critical',
      message: '温度被抬到 60 ℃：水解度大幅上升出界，把温度拖回 25 ℃ 或继续加酸压回 10 % 以内',
    },
    {
      key: 'addAcidSuppress',
      expr: '(salt>=4)*(acid>0)',
      threshold: 1,
      type: 'phase_change',
      message: '加盐酸抑制水解：H⁺ 浓度上升 → 水解平衡左移，水解度下降（54 % → 9.4 %），液色变浅',
    },
    {
      key: 'purifyWater',
      expr: '(clarify==1)*(alum==0)',
      threshold: 1,
      type: 'phase_change',
      message: '加入 FeCl₃ 净水剂：Fe³⁺ 水解生成胶体 → 浊度 100 → 15（胶体呈棕红）',
    },
    {
      key: 'purifyWaterAlum',
      expr: 'alum==1',
      threshold: 1,
      type: 'phase_change',
      message: '换成 Al₂(SO₄)₃ 净水剂：同样有效，胶体由棕红变白',
    },
  ],
  warnings: [
    '默认工况：salt = 0（NaCl）、c = 0.100 mol/L、T = 25 ℃、未加酸 → 水解度 0 %、pH 7.00、溶液呈中性。',
    '盐的编码：0 = NaCl、1 = NH₄Cl、2 = CH₃COONa、3 = Na₂CO₃、≥ 4 = FeCl₃。',
    '单位口径：水解度单位是 %，已水解弱离子浓度单位是 mol/L（教材用 7.6×10⁻⁶ / 4.5×10⁻³ / 3.7×10⁻² mol/L）。',
    '加水解生成 Fe(OH)₃ 胶体时液体是透明的红褐色（丁达尔效应），不是浑浊；蒸干灼烧剩 Fe₂O₃。',
    '教材 s9 的「60 ℃ → 49 %」与 s8 的升温趋势不自洽，本模型按 s8 显式标定计算（60 ℃ → 75.0 %），两者都判定越界。',
  ],
};
