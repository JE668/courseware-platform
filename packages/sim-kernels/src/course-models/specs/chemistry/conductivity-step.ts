/**
 * 课件规格 · conductivity-step（电解质的电离与溶液导电性、离子反应的实质）
 * ---------------------------------------------------------------------------
 * 教材：人教版必修第一册 第一章第二节「离子反应」· 选择性必修1 第一章第一节「电离平衡」
 * 公式原文（铜匠 steps[].eq）：
 *   NaCl = Na⁺ + Cl⁻；HCl = H⁺ + Cl⁻；CH₃COOH ⇌ CH₃COO⁻ + H⁺
 *   Ba²⁺ + 2OH⁻ + 2H⁺ + SO₄²⁻ = BaSO₄↓ + 2H₂O；Ba(OH)₂ + 2HCl = BaCl₂ + 2H₂O（无沉淀）
 *   Na⁺ → 负极侧 · Cl⁻ → 正极侧；Ba²⁺ + SO₄²⁻ = BaSO₄↓
 * 标定原文（steps[].eqCal）：
 *   0.10 mol/L NaCl 溶液 · 电源接通 → 15 mA、12.6 mS/cm
 *   1.5 V · 限流 60 Ω（熔融 NaCl 25 mA、3600 mS/cm；断电 0 mA）
 *   20.0 mL 0.05 mol/L Ba(OH)₂ + 0.10 mol/L 稀硫酸（V=0/5/10/15/20 mL → 19/14/0/15/18 mA）
 *   醋酸只电离 1.32 %，c(H⁺) 约 1.3×10⁻³ mol/L（为同浓度盐酸的 1/76）
 * 建模说明（物理常数，非课件拟合）：
 *   κ = Σ λᵢ·cᵢ，λ 为无限稀释离子摩尔电导率（S·cm²/mol）：H⁺ 349.8、OH⁻ 198.6、Ba²⁺ 127.2、
 *   SO₄²⁻ 160.0、Cl⁻ 76.3、Na⁺ 50.1、CH₃COO⁻ 40.9 → 0.10 mol/L NaCl 12.64、HCl 42.61、
 *   0.05 mol/L Ba(OH)₂ 26.22 mS/cm，与教材 12.6 / 42.6 / 26.1 一致；
 *   电流 I = U/(R_限流 + R_槽)，R_槽 = CELL_K/κ，写成 I = U·κ/(R_限流·κ + CELL_K)，κ=0 时读数为 0；
 *   CELL_K 由「12.64 mS/cm → 15 mA」定标；
 *   滴定站：20.0 mL 0.05 mol/L Ba(OH)₂（n(Ba²⁺)=1.0e-3 mol、n(OH⁻)=2.0e-3 mol），滴定剂浓度取参数 c
 *   （教材标定 0.10 mol/L），c·V/1000 = n(Ba²⁺) 时恰好完全反应（默认 10.0 mL）；
 *   换稀盐酸时 Ba²⁺ 不被带走，只中和，且 BaCl₂ 可溶 → 电流单调下降、没有最低点；
 *   醋酸 c(H⁺) = √(Ka·c)，Ka = 1.74e-5 由 α = 1.32 % @ 0.10 mol/L 反推（√(Ka·c)=1.32e-3 mol/L）。
 * 单位口径：schema 标注 kappaM='无量纲' 与教材的 mS/cm 不符，此处按教材口径记 mS/cm；
 *   I 按 schema 用 A（教材读数 15 mA = 0.015 A）；label / desc 沿用 schema 原文。
 * 表达式注意：引擎的 && 运算在左侧为假时会返回右值，条件组合统一写成布尔比较相乘。
 */
import type { CourseSpec } from '../../spec';

/** 滴定杯总体积（L）与滴入滴定剂的物质的量（mol） */
const VOL = '(V_CUP+V/1000)';
const N_T = '(c*V/1000)';
/** 碱过量（剩余 Ba(OH)₂）κ = 524.4·c；酸过量（剩余 H₂SO₄）κ = 859.6·c */
const K_BASE = '(524.4*(N_BA-' + N_T + ')/' + VOL + ')';
const K_ACID = '(859.6*(' + N_T + '-N_BA)/' + VOL + ')';
/** 换稀盐酸：Ba²⁺ 不被带走，只中和，BaCl₂ 可溶 → 电流单调下降 */
const K_HCL = '(LAM_BA*N_BA/' + VOL + '+LAM_OH*max(0,N_OH-' + N_T + ')/' + VOL + '+LAM_CL*' + N_T + '/' + VOL + '+LAM_H*max(0,' + N_T + '-N_OH)/' + VOL + ')';
const K_TIT = '(acid==1 ? (' + N_T + '<N_BA ? ' + K_BASE + ' : (' + N_T + '>N_BA ? ' + K_ACID + ' : 0)) : ' + K_HCL + ')';
/** 物态滑块只作用于待测样品（NaCl）；其余站位固定为水溶液 / 熔融对照 / 滴定杯 */
const KAPPA = '(sub==1 ? (form==0 ? 0 : (form==2 ? KAPPA_MOLT : (LAM_NA+LAM_CL)*c)) : sub==2 ? 0 : sub==3 ? 0 : sub==4 ? (LAM_H+LAM_CL)*c : sub==5 ? (LAM_H+LAM_AC)*sqrt(KA_AC*c) : sub==6 ? KAPPA_MOLT : ' + K_TIT + ')';
const IONS = `(sub==0 ? (acid==1 ? (${N_T}<N_BA ? '有（Ba²⁺、OH⁻ 剩余）' : (${N_T}>N_BA ? '有（H⁺、SO₄²⁻ 过量）' : '几乎没有（离子被沉淀与中和带走）')) : '有（Ba²⁺、OH⁻、Cl⁻：只中和不沉淀）') : sub==1 ? (form==0 ? '无（离子被束缚在晶体里）' : (form==2 ? '有（Na⁺、Cl⁻ 可自由移动）' : '有（Na⁺、Cl⁻ 自由移动）')) : sub==2 ? '几乎测不出（纯水导电极弱）' : sub==3 ? '无（蔗糖不电离）' : sub==4 ? '有（H⁺、Cl⁻ 自由移动）' : sub==5 ? '部分（CH₃COO⁻、H⁺ 可逆电离）' : '有（Na⁺、Cl⁻ 自由移动）')`;
const MAJOR = `(sub==0 ? (acid==1 ? (${N_T}<N_BA ? 'Ba²⁺、OH⁻' : (${N_T}>N_BA ? 'H⁺、SO₄²⁻' : '几乎没有自由离子')) : (${N_T}<N_OH ? 'Ba²⁺、OH⁻、Cl⁻' : 'Ba²⁺、Cl⁻')) : sub==1 ? (form==0 ? '—（晶体中无自由离子）' : 'Na⁺、Cl⁻') : sub==2 ? 'H⁺、OH⁻（极少）' : sub==3 ? '—（蔗糖不电离）' : sub==4 ? 'H⁺、Cl⁻' : sub==5 ? 'H⁺、CH₃COO⁻' : 'Na⁺、Cl⁻')`;

export const conductivityStepSpec: CourseSpec = {
  id: 'conductivity-step',
  title: '电解质的电离与溶液导电性、离子反应的实质',
  constants: {
    V_SRC: 1.5, // V，干电池组电压（eqCal 1.5 V）
    R_LIMIT: 60, // Ω，限流电阻（eqCal 限流 60 Ω）
    CELL_K: 505.6, // Ω·mS/cm，电池常数 R_槽 = CELL_K/κ（由 15 mA @ 12.64 mS/cm 定标）
    LAM_NA: 50.1, LAM_CL: 76.3, // S·cm²/mol，Na⁺ / Cl⁻ 无限稀释离子摩尔电导率
    LAM_H: 349.8, LAM_OH: 198.6, // S·cm²/mol，H⁺ / OH⁻
    LAM_BA: 127.2, LAM_SO4: 160.0, // S·cm²/mol，Ba²⁺ / SO₄²⁻
    LAM_AC: 40.9, // S·cm²/mol，CH₃COO⁻
    KAPPA_MOLT: 3600, // mS/cm，熔融 NaCl 电导率（eqCal 标定）
    KA_AC: 1.74e-5, // 醋酸电离常数（由 α = 1.32 % @ 0.10 mol/L 反推）
    N_BA: 1e-3, N_OH: 2e-3, // mol，滴定杯中 Ba²⁺ / OH⁻（20.0 mL × 0.05 mol/L）
    V_CUP: 0.020, // L，滴定杯初始体积 20.0 mL
  },
  observables: {
    kappaM: {
      expr: KAPPA, label: '电导率 κ', unit: 'mS/cm', desc: '测量口径：课件设定', precision: 3,
      formula: 'κ = Σ λᵢ·cᵢ；NaCl = Na⁺ + Cl⁻；HCl = H⁺ + Cl⁻；CH₃COOH ⇌ CH₃COO⁻ + H⁺；Ba²⁺ + SO₄²⁻ = BaSO₄↓',
    },
    I: {
      expr: '(pwr==1 ? (V_SRC*kappaM/(R_LIMIT*kappaM+CELL_K)) : 0)', label: '电流表读数 I', unit: 'A',
      desc: '主观测量：电流表读数 I', precision: 3,
      formula: 'I = U/(R_限流 + R_槽)，R_槽 = CELL_K/κ（教材读数 15 mA = 0.015 A）',
    },
    ions: {
      expr: IONS, label: '离子能否移动', unit: '无量纲', desc: '测量口径：由形态决定', precision: 3,
      formula: 'NaCl = Na⁺ + Cl⁻；Na⁺ → 负极侧 · Cl⁻ → 正极侧；C₁₂H₂₂O₁₁（非电解质，不电离）',
    },
    major: {
      expr: MAJOR, label: '主要离子', unit: '无量纲', desc: '测量口径：文字读数', precision: 3,
      formula: 'Ba²⁺ + 2OH⁻ + 2H⁺ + SO₄²⁻ = BaSO₄↓ + 2H₂O；Ba(OH)₂ + 2HCl = BaCl₂ + 2H₂O（无沉淀）',
    },
  },
  events: [
    { key: 'conducting', expr: 'I', threshold: 0.005, type: 'threshold',
      message: '电流表有读数（≥ 5 mA）：存在能自由移动的带电粒子' },
    { key: 'noCurrent', expr: 'I', threshold: 0.0005, gte: false, type: 'critical',
      message: '电流表几乎无读数：没有能自由移动的离子（干燥固体 / 蔗糖 / 蒸馏水）' },
    { key: 'endpointFound', expr: '((sub==0)*(acid==1)*(abs(V-10)<=0.5)*(I<=0.002))', threshold: 1, type: 'custom',
      message: '导电能力 · 找到终点：恰好完全反应，电流 ≤ 2 mA（保持 15 s）' },
    { key: 'precipitate', expr: '((sub==0)*(acid==1)*(V>0))', threshold: 1, type: 'phase_change',
      message: 'Ba²⁺ + SO₄²⁻ = BaSO₄↓：杯底白色沉淀，自由移动的离子被带走，电流先降' },
    { key: 'noPrecipitate', expr: '((sub==0)*(acid==0))', threshold: 1, type: 'custom',
      message: '换成稀盐酸：只发生中和，BaCl₂ 可溶，无沉淀，电流单调下降、没有最低点' },
    { key: 'powerOff', expr: '(pwr==0 ? 1 : 0)', threshold: 1, type: 'critical',
      message: '电源断开：无论样品状态，电流表读 0 mA' },
    { key: 'moltenHigh', expr: '((sub==1)*(form==2))', threshold: 1, type: 'phase_change',
      message: 'NaCl(s) —加热→ 熔融的 Na⁺ 与 Cl⁻：25 mA、3600 mS/cm（离子能自由移动）' },
    { key: 'weakAcid', expr: '(sub==5 ? 1 : 0)', threshold: 1, type: 'custom',
      message: 'CH₃COOH ⇌ CH₃COO⁻ + H⁺：只电离 1.32 %，导电能力约为同浓度盐酸的 1/76' },
    { key: 'strongAcid', expr: '(sub==4 ? 1 : 0)', threshold: 1, type: 'custom',
      message: 'HCl = H⁺ + Cl⁻：全部电离，0.10 mol/L 时 21 mA、42.6 mS/cm' },
    { key: 'nonElectrolyte', expr: '(sub==3 ? 1 : 0)', threshold: 1, type: 'custom',
      message: 'C₁₂H₂₂O₁₁（非电解质，不电离）：蔗糖溶液 0 mA' },
  ],
  warnings: [
    '参考工况：sub=1（0.10 mol/L NaCl 溶液）、form=1、电源接通 → 电流 15 mA（0.015 A）、电导率 12.6 mS/cm，与教材首屏一致',
    '形态滑块只作用于待测样品（NaCl）：干燥固体 0 mA / 水溶液 15 mA / 加热熔融 25 mA；盐酸、醋酸两站固定为水溶液',
    '滴定站（sub=0）：20.0 mL 0.05 mol/L Ba(OH)₂ + 0.10 mol/L 稀硫酸 → V=0/5/10/15/20 mL 时电流 19/14/0/15/18 mA；换稀盐酸 → 19/15/11 mA（单调下降、无最低点）',
    '单位按教材口径：kappaM 为 mS/cm（schema 标注「无量纲」），I 为 A（教材读数 15 mA）',
  ],
};
