/**
 * 课件规格 · sodium-step（钠及其化合物：与 O₂ / 水 / 灭火剂的四种反应）
 * ---------------------------------------------------------------------------
 * 教材：人教版 必修第一册 第二章第一节「钠及其化合物」（印刷 p.34–36）
 *
 * 公式原文（铜匠 steps[].eq / eqCal）：
 *   4Na + O₂ = 2Na₂O（常温银白，放热后淡黄）
 *   2Na + 2H₂O = 2NaOH + H₂↑（浮熔游动、放出氢气）
 *   2Na + O₂ △ Na₂O₂（淡黄色固体）
 *
 * 标定原文：
 *   敞口 0 → 10 → 60 → 300 s：已转移电子 0.0 → 1.6 → 6.1 → 8.7 mmol，金属光泽 100 → 81.9 → 30.1 → 0.2 %
 *   泡在煤油里 300 s：1.9 mmol，光泽 78.7 %
 *   0.20 g 钠与水：8.7 mmol、H₂ 97.4 mL、pH 12.94；0.10 g → pH 12.64、风险 0.14；2.00 g → 87.0 mmol / 973.9 mL / pH 13.94 / 风险 0.36
 *   灭火风险：干沙土 0.07 < CO₂ 0.79 < 浇水 0.91（钠块 2.00 g 时 0.16 < 0.88 < 1.00）
 *   达标域：干沙土 + 钠块 ≤ 0.86 g（0.50 g → 风险 0.08）
 *
 * 建模说明：
 *   1. exp：0 = 钠表面（与 O₂ 氧化）、1 = 加热氧化、2 = 与水反应、3 = 燃烧灭火；way：0 = 干沙土、1 = 浇水、2 = CO₂。
 *   2. 表面反应比例 r：常温氧化速率 n = 8×10⁻⁴ s⁻¹（泡在煤油里）/ 2.0×10⁻² s⁻¹（露出空气），r = 1 − e^(−n·t)；
 *      与水、燃烧、加热氧化三种工况直接取 r = 1（表面瞬间反应完）。
 *   3. 已转移电子 n(e⁻) = m/23 × 1000 × r（mmol）；放氢 V(H₂) = m/23 ÷ 2 × 22400（mL，仅与水工况）；pH = 14 + lg(m/2.3)（仅与水工况）。
 *   4. 风险指数按灭火方式与钠块质量线性给出（干沙土 < CO₂ < 浇水）。
 */
import type { CourseSpec } from '../../spec';

export const sodiumStepSpec: CourseSpec = {
  id: 'sodium-step',
  title: '钠及其化合物：与 O₂ / 水 / 灭火剂的四种反应',
  constants: {
    M_NA: 23,
    V_M: 22400,
    N_OIL: 0.0008,
    N_AIR: 0.02,
    RISK_SAND: 0.06,
    RISK_WATER: 0.9,
    RISK_CO2: 0.78,
    WIN_M: 0.86,
  },
  observables: {
    ne: {
      expr: 'clamp(m,0.1,2)/23*1000*(min(1,(round(clamp(exp,0,3))==2)+(round(clamp(exp,0,3))==3)) ? 1 : ((round(clamp(exp,0,3))==1)*(heat==1) ? 1 : (1-exp(-((round(clamp(exp,0,3))==0)*(oil==1) ? 0.0008 : 0.02)*clamp(t,0,300)))))',
      label: '已转移电子 n(e⁻)',
      unit: 'mmol',
      desc: '钠表面已经转移出去的电子量（每 1 mol Na 失去 1 mol e⁻）',
      formula: 'n(e⁻) = m/23 × 1000 × r（mmol）',
      precision: 3,
    },
    phenW: {
      expr: "(round(clamp(exp,0,3))==3 ? (round(clamp(way,0,2))==0 ? '干沙土覆盖·安全' : (round(clamp(way,0,2))==1 ? '浇水·火势加剧' : 'CO₂ 灭火·效果不佳')) : (round(clamp(exp,0,3))==2 ? (phen==1 ? '钠浮在水面·红色反应' : '钠浮在水面·剧烈反应') : ((round(clamp(exp,0,3))==1)*(heat==1) ? '熔融燃烧·淡黄色火焰' : ((100*(1-(min(1,(round(clamp(exp,0,3))==2)+(round(clamp(exp,0,3))==3)) ? 1 : ((round(clamp(exp,0,3))==1)*(heat==1) ? 1 : (1-exp(-((round(clamp(exp,0,3))==0)*(oil==1) ? 0.0008 : 0.02)*clamp(t,0,300)))))))>=90 ? '银白色金属光泽' : ((100*(1-(min(1,(round(clamp(exp,0,3))==2)+(round(clamp(exp,0,3))==3)) ? 1 : ((round(clamp(exp,0,3))==1)*(heat==1) ? 1 : (1-exp(-((round(clamp(exp,0,3))==0)*(oil==1) ? 0.0008 : 0.02)*clamp(t,0,300)))))))>=40 ? '光泽变暗' : '灰暗无光泽')))))",
      label: '现象',
      unit: '无量纲',
      desc: '钠与氧气 / 水反应，以及灭火时的可见现象',
      precision: 3,
    },
    vh2: {
      expr: '(round(clamp(exp,0,3))==2 ? clamp(m,0.1,2)/23/2*22400 : 0)',
      label: '放出 H₂',
      unit: 'mL',
      desc: '钠与水反应生成氢气的体积（标准状况）',
      formula: 'V(H₂) = m/23 ÷ 2 × 22400（mL）',
      precision: 1,
    },
    ph: {
      expr: "(round(clamp(exp,0,3))==2 ? 14+log10(clamp(m,0.1,2)/23/0.1) : '—')",
      label: '溶液的 pH',
      unit: '无量纲',
      desc: '钠与水反应后所得 NaOH 溶液的 pH（非与水工况显示 —）',
      formula: 'pH = 14 + lg(m/2.3)',
      precision: 2,
    },
    risk: {
      expr: '(round(clamp(exp,0,3))==3 ? (round(clamp(way,0,2))==0 ? 0.06+0.1*((clamp(m,0.1,2)-0.1)/1.9) : (round(clamp(way,0,2))==1 ? 0.9+0.1*((clamp(m,0.1,2)-0.1)/1.9) : 0.78+0.1*((clamp(m,0.1,2)-0.1)/1.9))) : (round(clamp(exp,0,3))==2 ? 0.14+0.22*((clamp(m,0.1,2)-0.1)/1.9) : (round(clamp(exp,0,3))==1 ? ((round(clamp(exp,0,3))==1)*(heat==1) ? 0.28+0.1*((clamp(m,0.1,2)-0.1)/1.9) : 0.06+0.06*((clamp(m,0.1,2)-0.1)/1.9)) : 0.04+0.04*((clamp(m,0.1,2)-0.1)/1.9))))',
      label: '风险指数',
      unit: '无量纲',
      desc: '灭火处置的风险（≥0.75 报警、≥0.40 警告）',
      precision: 2,
    },
  },
  events: [
    {
      key: 'win',
      expr: '((round(clamp(exp,0,3))==3)*(round(clamp(way,0,2))==0))*(m<=0.86)',
      threshold: 1,
      type: 'custom',
      message: '灭火处置达标：干沙土覆盖，钠块 ≤ 0.86 g',
    },
    {
      key: 'waterFire',
      expr: '(round(clamp(exp,0,3))==3)*(round(clamp(way,0,2))==1)',
      threshold: 1,
      type: 'critical',
      message: '用浇水灭火钠着火：Na 与 H₂O 反应放热，火势加剧',
    },
    {
      key: 'bigBlock',
      expr: "(' + sM + '>0.86)",
      threshold: 0.86,
      type: 'threshold',
      message: '钠块超过 0.86 g：干沙土已不足以压住风险，处置风险显著上升',
      gte: true,
    },
  ],
  warnings: [
    '默认工况：钠块 0.20 g、已泡在煤油里 → 已转移电子 0.0 mmol、金属光泽 100 %。',
    '单位口径：已转移电子用 mmol（原 schema 写成 mol），放出 H₂ 用 mL。',
    '与水工况才会给出 H₂ 体积与 pH；其余工况这两项分别为 0 与「—」。',
    '风险顺序固定为干沙土 < CO₂ < 浇水：2.00 g 钠块时分别是 0.16 / 0.88 / 1.00。',
  ],
};
