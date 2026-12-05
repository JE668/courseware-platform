/**
 * 课件规格 · titration-step（酸碱中和滴定：终点判断与浓度计算）
 * ---------------------------------------------------------------------------
 * 教材：人教版 选择性必修1 第三章第二节「水的电离和溶液的 pH」· 三、酸碱中和滴定（印刷 p.63）
 *
 * 公式原文（铜匠 steps[].eq / eqCal）：
 *   c(HCl)·V(HCl) = c(NaOH)·V(NaOH)；NaOH 20.00 mL、c(HCl) = 0.1000 mol/L
 *   酚酞变色范围 pH 8.2–10，甲基橙 3.1–4.4；终点取变色起点 pH = 8.2（酚酞）/ 4.4（甲基橙）
 *
 * 标定原文：
 *   20.00 mL NaOH + 0.1000 mol/L HCl → 终点 21.04 mL，pH 13.02 → 10.53（20.90 mL）→ 9.99（21.00 mL）→ 7.00（21.04 mL）
 *   突跃范围 4.30–9.70；算得浓度 0.1052 mol/L
 *   滴定管未用 HCl 润洗 → 终点 21.46 mL、0.1073 mol/L；未赶气泡 → 0.1055；仰视 → 0.1047；俯视 → 0.1057
 *   锥形瓶用待测液润洗 → 0.1068 mol/L；甲基橙与酚酞终点体积差 0.017 mL
 *
 * 建模说明：
 *   1. 有效盐酸体积 V_eff = V + dV；酸浓度 c(HCl) = 0.1 mol/L（已润洗）或 0.1×25/25.5 = 0.0980392 mol/L（未润洗）。
 *   2. 锥形瓶中 NaOH 物质的量折算体积 n = 2.104 mL（干燥）或 2.104 + 0.3×0.1052 = 2.13556 mL（用待测液润洗）。
 *   3. pH 由剩余 H⁺/OH⁻ 的物质的量与总体积算出：s = c(HCl)·V_eff − n，pH = −lg(s/(20 + V_eff))（s > 0）或 14 + lg(−s/(20 + V_eff))（s < 0），|s| < 10⁻⁹ 时取 7.00。
 *   4. 终点体积由指示剂变色起点反解：V_end = (n + 20·10⁻ᵖ)/(c(HCl) − 10⁻ᵖ)。
 */
import type { CourseSpec } from '../../spec';

export const titrationStepSpec: CourseSpec = {
  id: 'titration-step',
  title: '酸碱中和滴定：终点判断与浓度计算',
  constants: {
    C_HCL: 0.1,
    C_NAOH: 0.1,
    V_NAOH: 20,
    N_BASE: 2.104,
    N_FLASK: 2.13556,
    PH_PHENOL: 8.2,
    PH_METHYL: 4.4,
  },
  observables: {
    pH: {
      expr: '(abs(((rinse==1 ? 0.1 : 0.0980392156862745)*(clamp(V+dV,-40,40))-(flask==1 ? 2.104 : 2.13556)))<0.000000001 ? 7 : (((rinse==1 ? 0.1 : 0.0980392156862745)*(clamp(V+dV,-40,40))-(flask==1 ? 2.104 : 2.13556))>0 ? clamp(-log10(((rinse==1 ? 0.1 : 0.0980392156862745)*(clamp(V+dV,-40,40))-(flask==1 ? 2.104 : 2.13556))/(20+(clamp(V+dV,-40,40)))),0,14) : clamp(14+log10((((rinse==1 ? 0.1 : 0.0980392156862745)*(clamp(V+dV,-40,40))-(flask==1 ? 2.104 : 2.13556)))*-1/(20+(clamp(V+dV,-40,40)))),0,14)))',
      label: '锥形瓶 pH',
      unit: '无量纲',
      desc: '滴定过程中锥形瓶内溶液的 pH',
      formula: 'pH = −lg(s/(20+V)) 或 14 + lg(−s/(20+V))',
      precision: 2,
    },
    Vread: {
      expr: '((clamp(V+dV,-40,40))+(bubble==1 ? 0 : 0.05)+(read==1 ? -0.1 : (read==2 ? 0.1 : 0)))',
      label: '滴定管末读数',
      unit: 'mL',
      desc: '滴定管的最终读数（含气泡未赶出的 0.05 mL 与俯仰视估读误差）',
      precision: 2,
    },
    cCalc: {
      expr: '(0.1*((clamp(V+dV,-40,40))+(bubble==1 ? 0 : 0.05)+(read==1 ? -0.1 : (read==2 ? 0.1 : 0)))/20)',
      label: '算出的浓度',
      unit: 'mol/L',
      desc: '由末读数反算出的待测盐酸浓度',
      formula: 'c = c(NaOH)·V(NaOH)/V(HCl) = 0.1×20/V',
      precision: 4,
    },
    stat: {
      expr: "((clamp(V+dV,-40,40))<(((flask==1 ? 2.104 : 2.13556)+20*pow(10,-(ind==1 ? 8.2 : 4.4)))/((rinse==1 ? 0.1 : 0.0980392156862745)-pow(10,-(ind==1 ? 8.2 : 4.4))))-0.000000001 ? '未到终点·指示剂未变色' : ((clamp(V+dV,-40,40))<=round(((((flask==1 ? 2.104 : 2.13556)+20*pow(10,-(ind==1 ? 8.2 : 4.4)))/((rinse==1 ? 0.1 : 0.0980392156862745)-pow(10,-(ind==1 ? 8.2 : 4.4))))+0.02)*100)/100+0.000000001 ? '终点到达·指示剂恰好变色' : '已过量·超过终点'))",
      label: '终点判断',
      unit: '无量纲',
      desc: '指示剂是否到达变色点、是否已经过量',
      precision: 3,
    },
  },
  events: [
    {
      key: 'win',
      expr: '((clamp(V+dV,-40,40))>=21.04)*((clamp(V+dV,-40,40))<=21.06)',
      threshold: 1,
      type: 'custom',
      message: '终点判断正确：滴定管读数落在 21.04–21.06 mL',
    },
    {
      key: 'over',
      expr: "(' + Vd + '>21.06)",
      threshold: 21.06,
      type: 'threshold',
      message: '滴定过量：终点后继续滴加，指示剂已过变色点',
      gte: true,
    },
    {
      key: 'notRinsed',
      expr: '(rinse==0)',
      threshold: 1,
      type: 'critical',
      message: '滴定管未用待测盐酸润洗：残留蒸馏水把盐酸稀释，终点后移、结果偏高',
    },
    {
      key: 'bubble',
      expr: '(bubble==0)',
      threshold: 1,
      type: 'phase_change',
      message: '尖嘴嘴尖有气泡：读数包含了填充气泡的体积，结果偏低',
    },
  ],
  warnings: [
    '默认工况：20.00 mL NaOH + 0.1000 mol/L HCl，酚酞、已润洗、已赶气泡、锥形瓶干燥 → 终点 21.04 mL、算得 0.1052 mol/L。',
    '单位口径：滴定管末读数用 mL。',
    '锥形瓶用待测液润洗会使结果偏高（0.1068 mol/L），滴定管未润洗同样偏高（0.1073 mol/L）。',
    '甲基橙终点 21.057 mL 与酚酞终点 21.040 mL 相差 0.017 mL，突跃范围 4.30–9.70。',
  ],
};
