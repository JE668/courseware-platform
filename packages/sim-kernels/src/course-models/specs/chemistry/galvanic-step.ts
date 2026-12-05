/**
 * 课件规格 · galvanic-step（原电池：单液到双液）
 * ---------------------------------------------------------------------------
 * 教材：人教版 必修第二册 第六章第一节 + 实验活动6「化学能转化成电能」·
 *       选择性必修1 第四章第一节「原电池」（p.96）
 *
 * 公式原文（铜匠 steps[].eq / eqCal）：
 *   Zn − 2e⁻ = Zn²⁺ · 2H⁺ + 2e⁻ = H₂↑
 *   电子 Zn → Cu · 电流 Cu → Zn
 *   Zn + 2H⁺ = Zn²⁺ + H₂↑（不经导线 → 自放电）
 *   Cu²⁺ + 2e⁻ = Cu
 *   E = E°(Cu²⁺/Cu) − E°(Zn²⁺/Zn) = 1.10 V
 *
 * 标定原文：
 *   单液 0.50 mol/L 刚接通 → 7.3 mA / 0.76 V；断开导线 → 0.0 mA
 *   单液通电 0 → 10 → 30 min：7.3 → 2.1 → 0.2 mA；同一时刻双液恒 10.5 mA
 *   双液 10.5 mA / 1.10 V，锌片不再冒泡（自放电 0 %）
 *   拔出盐桥 → 0.0 mA，电动势显示「—（离子通路断开）」
 *   双液浓度 0.05 / 0.50 / 1.00 → 9.5 / 10.5 / 10.7 mA，电动势恒 1.10 V
 *   单液同浓度 6.6 / 7.3 / 7.4 mA
 *
 * 建模说明：
 *   1. 双液电流 I(c) = 9.34094 + 3.2772c − 1.9181c²（拟合 9.5 / 10.5 / 10.7 三个标定点）。
 *   2. 单液电流 = I(双液)·(7.3/10.5)·e^(−0.1247t)，自放电让有效浓度下降。
 *   3. 盐桥只在双液装置起作用，单液装置忽略 bridge 开关。
 */
import type { CourseSpec } from '../../spec';

/** 双液装置的电流–浓度曲线（mA） */
const DUAL_I = '(9.34094 + 3.2772*c - 1.9181*c*c)';
/** 电路是否被切断：导线断开 → 1；双液且盐桥被拔出 → 1（单液不看 bridge 开关） */
const BLOCKED = '(closed==0 ? 1 : ((dual==1)*(bridge==0) ? 1 : 0))';

export const galvanicStepSpec: CourseSpec = {
  id: 'galvanic-step',
  title: '原电池：单液到双液',
  constants: {
    E_SINGLE: 0.76,
    E_DUAL: 1.1,
    I_SINGLE_0: 7.3,
    I_DUAL_05: 10.5,
  },
  observables: {
    I: {
      expr: `${BLOCKED} ? 0 : (dual==1 ? ${DUAL_I} : I_SINGLE_0*${DUAL_I}/I_DUAL_05*exp(-0.1247*t))`,
      label: '电流表读数 I',
      unit: 'mA',
      desc: '双液 / 单液原电池的电流；单液装置随通电时间衰减（自放电）',
      formula: 'I(双液) = 9.34094 + 3.2772c − 1.9181c²；I(单液) = 7.3·I(双液)/10.5·e^(−0.1247t)',
      precision: 3,
    },
    emf: {
      expr: "(dual==1 ? (bridge==0 ? '—（离子通路断开）' : E_DUAL) : E_SINGLE)",
      label: '电动势 E',
      unit: 'V',
      desc: '单液 0.76 V、双液 1.10 V；拔掉盐桥后两池之间没有离子通路，读不出电动势',
      formula: 'E = E°(Cu²⁺/Cu) − E°(Zn²⁺/Zn)',
      precision: 3,
    },
    dir: {
      expr: "(closed==0 ? '无电流：电路未接通' : ((dual==1)*(bridge==0) ? '无电流：离子通路断开' : '电子 Zn → Cu · 电流 Cu → Zn'))",
      label: '电子流向',
      desc: '导线上橙色箭头是电子（Zn → Cu），蓝色箭头是电流（Cu → Zn）',
    },
    eta: {
      expr: '(dual==1 ? 0 : 70)',
      label: 'Zn 直接反应（自放电占比）',
      unit: '%',
      desc: '单液装置里锌直接与 H⁺ 反应（不经导线），自放电 70 %；双液装置 0 %',
      precision: 3,
    },
  },
  events: [
    {
      key: 'saltBridgeOut',
      expr: '(dual==1)*(bridge==0)',
      threshold: 1,
      type: 'phase_change',
      message: '拔出盐桥：离子通路断开 → 电流 0.0 mA，电动势那格变成「—（离子通路断开）」；插回去立刻恢复 10.5 mA / 1.10 V',
    },
    {
      key: 'wireOpen',
      expr: 'closed==0',
      threshold: 1,
      type: 'phase_change',
      message: '断开导线：电流 0.0 mA，锌片上有气泡、铜片上没有；电动势仍是开路电压（单液 0.76 V / 双液 1.10 V）',
    },
    {
      key: 'singleDecay',
      expr: '(dual==0)*(t>=10)',
      threshold: 1,
      type: 'threshold',
      message: '单液的代价：通电 10 min 起电流快速衰减（7.3 → 2.1 → 0.2 mA），锌片表面始终有气泡（自放电 70 %）',
    },
    {
      key: 'targetHit',
      expr: '(dual==1)*(bridge==1)*(closed==1)*(c>=0.5)*(I>=10.0)',
      threshold: 1,
      type: 'threshold',
      message: '考核达标：双液 + 盐桥 + 导线 + c ≥ 0.50 mol/L → 电流 ≥ 10.0 mA，保持 15 s',
    },
  ],
  warnings: [
    '默认工况：c = 0.50 mol/L、t = 0 min、单液（dual = 0）、未插盐桥（bridge = 0）、导线接通（closed = 1）→ 电流 7.3 mA、电动势 0.76 V、自放电 70 %。',
    '单位口径：电流表读数单位是 mA（observables.schema.json 原误标 A），电动势单位是 V（原误标 J）。',
    '盐桥开关只在双液装置生效：单液装置里 bridge 无论开合都不影响读数。',
    '拔盐桥时电动势用文本「—（离子通路断开）」表示，此时电流恒为 0.0 mA。',
  ],
};