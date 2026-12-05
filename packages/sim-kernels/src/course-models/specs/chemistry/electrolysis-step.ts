/**
 * 课件规格 · electrolysis-step（电解原理：电解氯化铜溶液与饱和食盐水） ---------------------------------------------------------------------------
 * 教材：人教版 选择性必修1 第四章第二节「电解池」· 实验 4-2 · 电解饱和食盐水 公式原文（铜匠 steps[].eq / eqCal）：   Cu²⁺ + 2Cl⁻ =电解= Cu + Cl₂↑   2Cl⁻ + 2H₂O =电解= Cl₂↑ + H₂↑ + 2OH⁻
 *   阳极 2Cl⁻ − 2e⁻ = Cl₂↑（氧化）｜阴极 Cu²⁺ + 2e⁻ = Cu（还原）   阴极 2H₂O + 2e⁻ = H₂↑ + 2OH⁻（食盐水）   Q = I·t ｜ m(Cu) = Q·M/(2F)   阴离子 → 阳极 ｜ 阳离子 → 阴极（电子只在外电路） 标定原文：
 *   两台电解池 · 一张实验台 · 全程不换场景；25 % CuCl₂ 溶液 · 两根石墨棒 · 接通直流电源   0.20 A 下：60 s → 铜 4.0 mg / Cl₂ 1.5 mL；300 s → 19.8 mg / 7.6 mL；
 *   600 s → 39.5 mg / 15.2 mL；1800 s → 118.6 mg / 45.7 mL；0.40 A × 600 s → 79.0 mg / 30.5 mL
 *   食盐水：阴极 H₂ 15.2 mL、阳极 Cl₂ 15.2 mL（两极气体 1 : 1），阴极区 c(OH⁻) = 82.9 mmol/L   铜片阳极：阳极不再冒气泡、试纸不变蓝，铜片溶解，阴极照旧析出铜 39.5 mg
 *   考核：① 池阴极正好析出 29.6 mg 铜并保持 15 s → Q ≈ 90 C（89.6–92.6 C） 建模说明：   观测量 I 与参数 I 同名：I 的表达式用 pwr 开关表达（pwr=1 → 电流设定值，pwr=0 → 0.00 A），
 *   求值时先取参数值再回写，故不构成自引用死循环。   电荷量 Q = I·t；m(Cu) = Q·M(Cu)/(2F) = 0.329325 mg/C；   两极气体 V = Q·V_m/(2F)，取 25 ℃ 摩尔体积 24.5 L/mol → 0.126962 mL/C；
 *   阴极区 c(OH⁻) = Q/(F·V_阴极)，取阴极区体积 15.0 mL → 0.690951 mmol/L per C。
 */
import type { CourseSpec } from '../../spec';
const F_CONST = 96485.33; // 法拉第常数 C/mol
const M_CU_G = 63.55; // M(Cu) g/mol
const V_MOL_L = 24.5; // 25 ℃ 摩尔体积 L/mol（教材 Cl₂ / H₂ 体积口径）
const V_CATH_L = 0.015; // 阴极区溶液体积 L（教材标准值表 10/13）
/** 阴极析出铜 mg（保留 1 位小数） */
const MG_CU = '(floor(I*t*MG_PER_C*10+0.5)/10)';
/** 两极气体体积 mL（保留 1 位小数） */
const ML_GAS = '(floor(I*t*ML_PER_C*10+0.5)/10)';
/** 阴极区 c(OH⁻) mmol/L（保留 1 位小数） */
const C_OH = '(floor(I*t*OH_PER_C*10+0.5)/10)';
export const electrolysisStepSpec: CourseSpec = {
  id: 'electrolysis-step',
  title: '电解原理：电解氯化铜溶液与饱和食盐水',
  constants: {
    F_CONST: F_CONST,
    M_CU_G: M_CU_G,
    V_MOL_L: V_MOL_L,
    V_CATH_L: V_CATH_L,
    MG_PER_C: +(M_CU_G * 1000 / (2 * F_CONST)).toFixed(6), // 0.329325 mg(Cu)/C
    ML_PER_C: +((V_MOL_L * 1000) / (2 * F_CONST)).toFixed(6), // 0.126962 mL(气体)/C
    OH_PER_C: +(1000 / (F_CONST * V_CATH_L)).toFixed(6), // 0.690951 mmol/L per C
  },
  observables: {
    I: {
      expr: 'pwr==1 ? I : 0', label: '电流表读数', unit: 'A', desc: '主观测量：电流表读数', formula: '电源接通时读数等于电流设定值 I（未接通为 0.00 A）', precision: 3,
    },
    cath: {
      expr:
        `(pwr==0 ? '无（未通电）' : (bath==0 ? ('铜（红色固体析出） ${MG_CU} mg') : ('氢气 H₂（气泡） ${ML_GAS} mL，阴极区留下 OH⁻')))`,
      label: '阴极产物', unit: '无量纲', desc: '测量口径：示意读数', formula: 'Cu²⁺ + 2e⁻ = Cu；食盐水 2H₂O + 2e⁻ = H₂↑ + 2OH⁻（H⁺ 比 Na⁺ 容易得电子）', precision: 3,
    },
    an: {
      expr:
        `(pwr==0 ? '无（未通电）' : (bath==0 ? (cuAnode==1 ? '无气体（铜片阳极溶解变薄：Cu − 2e⁻ = Cu²⁺），KI 试纸不变蓝' : ('氯气（黄绿色气泡） ${ML_GAS} mL' + (ki==1 ? '，湿润 KI 淀粉试纸变蓝' : '，阳极口没有试纸，无法检验 Cl₂'))) : ('氯气（黄绿色气泡） ${ML_GAS} mL' + (ki==1 ? '，湿润 KI 淀粉试纸变蓝' : '，阳极口没有试纸，无法检验 Cl₂'))))`,
      label: '阳极产物', unit: '无量纲', desc: '测量口径：示意读数', formula: '2Cl⁻ − 2e⁻ = Cl₂↑；铜片阳极 Cu − 2e⁻ = Cu²⁺（活性阳极溶解、不放氯气）', precision: 3,
    },
    ind: {
      expr:
        `(pwr==0 ? '未通电' : (bath==0 ? (cuAnode==1 ? ('阳极不冒气泡、KI 试纸不变蓝，铜片逐渐溶解变薄；阴极照旧析出铜 ${MG_CU} mg（阳极溶解量 = 阴极析出量）') : (ki==1 ? ('阴极析出红色铜 ${MG_CU} mg、阳极冒黄绿色气泡 ${ML_GAS} mL，湿润 KI 淀粉试纸变蓝；Cu²⁺ 移向阴极、Cl⁻ 移向阳极，电子只在外电路') : ('阴极析出红色铜 ${MG_CU} mg、阳极冒黄绿色气泡 ${ML_GAS} mL；阳极口没有试纸，无法检验 Cl₂'))) : (phen==1 ? ('阴极冒 H₂ 气泡、滴酚酞变红并向外扩散（阴极区 c(OH⁻) = ${C_OH} mmol/L），阳极冒 Cl₂ 气泡，两极气体 1 : 1') : ('阴极冒 H₂ 气泡、阳极冒 Cl₂ 气泡，两极气体 1 : 1；溶液中出现 NaOH（未滴酚酞看不出碱性）'))))`,
      label: '现象', unit: '无量纲', desc: '测量口径：文字读数', formula: '通电时离子定向迁移：阴离子 → 阳极、阳离子 → 阴极，电子只在外电路从负极走向阴极', precision: 3,
    },
  },
  events: [
    {
      key: 'powerOff', expr: 'pwr==0', threshold: 1, type: 'critical', message: '电源未接：电流表 0.00 A，现象「未通电」',
    },
    {
      key: 'powerOn', expr: 'pwr==1', threshold: 1, type: 'phase_change', message: '接通直流电源：电流表有读数，离子定向迁移、两极发生氧化还原反应',
    },
    {
      key: 'cuCathode', expr: '(bath==0)*(pwr==1)*(I>0)', threshold: 1, type: 'phase_change', message: '阴极：Cu²⁺ + 2e⁻ = Cu，慢慢盖上一层红色的铜',
    },
    {
      key: 'clAnode', expr: '(bath==0)*(pwr==1)*(cuAnode==0)*(I>0)', threshold: 1, type: 'phase_change', message: '阳极：2Cl⁻ − 2e⁻ = Cl₂↑，黄绿色气泡，湿润 KI 淀粉试纸变蓝',
    },
    {
      key: 'activeAnode', expr: 'cuAnode==1', threshold: 1, type: 'custom', message: '铜片阳极：Cu − 2e⁻ = Cu²⁺，阳极溶解变薄、不产生氯气，试纸不变蓝',
    },
    {
      key: 'noTestPaper', expr: 'ki==0', threshold: 1, type: 'custom', message: '阳极口没有湿润 KI 淀粉试纸：无法用试纸检验氯气',
    },
    {
      key: 'saltBath', expr: '(bath==1)*(pwr==1)', threshold: 1, type: 'phase_change', message: '换成饱和食盐水：阴极 H₂、阳极 Cl₂，两极气体 1 : 1，溶液中出现 NaOH',
    },
    {
      key: 'phenolphthalein', expr: '(bath==1)*(phen==1)*(pwr==1)', threshold: 1, type: 'phase_change', message: '阴极区滴酚酞变红并向外扩散：阴极生成 OH⁻',
    },
    {
      key: 'noPhenolphthalein', expr: '(bath==1)*(phen==0)', threshold: 1, type: 'custom', message: '未滴酚酞：只看得到两极冒气泡，看不出碱性',
    },
    {
      key: 'cuTarget', expr: '(bath==0)*(cuAnode==0)*(I*t>=89.6)*(I*t<=92.6)', threshold: 1, type: 'threshold', message: '电解原理 · 29.6 mg 铜达标（电量落在 89.6–92.6 C）',
    },
    {
      key: 'overProduct', expr: '(bath==0)*(I*t>92.6)', threshold: 1, type: 'critical', message: '铜析出超标：把电流调小或缩短通电时间（0.20 A × 450 s 刚好 29.6 mg）',
    },
  ],
  warnings: [
    '默认工况（params.schema.json）：bath=0（① CuCl₂ 溶液）、I=0.2 A、t=0 s、pwr=0 → 电流表 0.00 A、现象「未通电」。',
    '观测量 I 与参数 I 同名：I 的表达式用 pwr 开关表达（pwr=1 → 电流设定值，pwr=0 → 0），求值时先取参数值再回写。',
    '产物量只由电量 Q = I·t 决定：m(Cu) = 0.329325·Q mg，两极气体 = 0.126962·Q mL（25 ℃），阴极区 c(OH⁻) = 0.690951·Q mmol/L。',
    '教材参考点：0.20 A × 600 s → 铜 39.5 mg、Cl₂ 15.2 mL、阴极区 c(OH⁻) 82.9 mmol/L；考核 29.6 mg 铜对应 Q = 89.6–92.6 C。',
    '铜片阳极（cuAnode=1）时阳极溶解、不产生氯气；阴极仍析铜，阳极溶解量 = 阴极析出量，溶液 c(Cu²⁺) 基本不变。',
  ],
};
