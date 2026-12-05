/**
 * 课件规格 · iron-step（铁及其化合物：铁的价态转化）
 * ---------------------------------------------------------------------------
 * 教材：人教版 必修第一册 第三章第一节「铁及其化合物」+ 实验活动 2 + 研究与实践「检验食品中的铁元素」
 *
 * 公式原文（铜匠 steps[].eq / eqCal）：
 *   4Fe(OH)₂ + O₂ + 2H₂O → 4Fe(OH)₃（敞口氧化，沉淀由白变灰绿再变红褐）
 *   Fe³⁺ + 3SCN⁻ ⇌ Fe(SCN)₃（KSCN 检验显红）
 *   2Fe³⁺ + Fe → 3Fe²⁺（加过量铁粉，把铁的价态压到 +2）
 *   2Fe²⁺ + Cl₂ → 2Fe³⁺ + 2Cl⁻（加氯水，把铁的价态提到 +3）
 *   4Fe²⁺ + O₂ + 4H⁺ → 4Fe³⁺ + 2H₂O（菠菜滤液加稀硝酸后氧化）
 *
 * 标定原文：
 *   沉淀站敞口：0 s 白色 0.0 % → 10 s 灰绿 18.1 % → 45 s 红褐 59.3 % → 120 s 红褐 90.9 %
 *   隔绝空气：60 s 4.7 %、120 s 9.2 %，沉淀仍是白色
 *   检验站：FeCl₃ 对照管 100 % 变红、FeCl₂ 实验管 0 % 不变红（浅绿）
 *   转化站：加过量铁粉 100 → 0 %（Fe³⁺ 0 / Fe²⁺ 75 mmol/L）；加氯水 0 → 100 %（Fe³⁺ 75 / Fe²⁺ 0）
 *   检铁站（菠菜滤液）：不加稀硝酸 5.0 %（红色强度 0.03）；加少量稀硝酸 → 100 %（强度 0.60）
 *
 * 建模说明：
 *   1. tube：0 = ①沉淀站、1 = ②检验站、2 = ③转化站、3 = ④检铁站（取值先夹到 0–3）。
 *   2. 沉淀站三价铁分数 φ = 100(1 − e^(−τt))：敞口 τ = 0.02 s⁻¹、隔绝空气 τ = 8×10⁻⁴ s⁻¹。
 *   3. 沉淀颜色分界：φ < 12 白色、12 ≤ φ < 55 灰绿色、φ ≥ 55 红褐色。
 *   4. 其余三站的 φ 由 c(Fe³⁺)/(c(Fe³⁺)+c(Fe²⁺)) 给出，浓度直接用 mmol/L 口径，避免浮点尾巴。
 *   5. KSCN 显色强度 A = c(Fe³⁺)/50（c 以 mmol/L 计）：未滴加 → 关闭；A < 0.5 mmol/L 不变红；
 *      0.5 ≤ A < 25 mmol/L 微红；A ≥ 25 mmol/L 变红（对应源码 A = c(Fe³⁺)/0.05 mol/L）。
 */
import type { CourseSpec } from '../../spec';

/** 工位号（夹到 0–3） */
const ST = 'min(tube,3)';

/** c(Fe³⁺)（mmol/L） */
const C3 = `(${ST}==1 ? 0 : ${ST}==2 ? (fe==1 ? (cl2==1 ? 75 : 0) : 50) : ${ST}==3 ? (hno3==1 ? 30 : 1.5) : 0)`;

/** c(Fe²⁺)（mmol/L） */
const C2 = `(${ST}==1 ? 50 : ${ST}==2 ? (fe==1 ? (cl2==1 ? 0 : 75) : 0) : ${ST}==3 ? (hno3==1 ? 0 : 28.5) : 0)`;

/** KSCN 显色强度 A（= c(Fe³⁺)/50） */
const A = `(${C3}/50)`;

/** 三价铁分数 φ（%） */
const PHI = `(${ST}==0 ? 100*(1-exp(-(seal==1 ? 0.0008 : 0.02)*t)) : ((${C3}+${C2})==0 ? 0 : 100*${C3}/(${C3}+${C2})))`;

/** 溶液本底颜色（检验站 / 转化站 / 检铁站） */
const SOLUTION_COLOR = `(${ST}==3 ? (hno3==1 ? '浅黄色（Fe³⁺）' : '黄绿色（Fe²⁺）') : (phi>=99 ? '棕黄色（Fe³⁺）' : (phi<=1 ? '浅绿色（Fe²⁺）' : '混合色（Fe²⁺/Fe³⁺）')))`;

export const ironStepSpec: CourseSpec = {
  id: 'iron-step',
  title: '铁及其化合物：铁的价态转化',
  constants: {
    PHI_WHITE: 12,
    PHI_GREY: 55,
    C2_FE_MM: 50,
    C2_REDUCED_MM: 75,
    C_SAMPLE_MM: 30,
    PHI_TEST: 5,
  },
  observables: {
    phi: {
      expr: PHI,
      label: '三价铁分数 φ',
      unit: '%',
      desc: 'c(Fe³⁺) 占 c(Fe³⁺)+c(Fe²⁺) 的比例；沉淀站取被氧化掉的 Fe(OH)₂ 比例',
      formula: 'φ = 100(1 − e^(−τt))（τ：敞口 0.02 s⁻¹、隔绝空气 8×10⁻⁴ s⁻¹）；其余工位 φ = 100·c(Fe³⁺)/(c(Fe³⁺)+c(Fe²⁺))',
      precision: 1,
    },
    color: {
      expr: `(${ST}==0 ? (phi<12 ? '白色（Fe(OH)₂）' : (phi<55 ? '灰绿色（Fe(OH)₂→Fe(OH)₃）' : '红褐色（Fe(OH)₃）')) : (((kscn==1)*(${A}>=0.5))==1 ? '红色（KSCN 显色）' : ${SOLUTION_COLOR}))`,
      label: '颜色',
      desc: '沉淀站按氧化分数分白 / 灰绿 / 红褐；其余工位按溶液本底色，KSCN 显红时显示红色',
      precision: 1,
    },
    kscn: {
      expr: `(${ST}==0 ? '本工位不适用' : (kscn==1 ? (${A}<0.5 ? '不变红' : (${A}<25 ? '微红（很浅）' : '变红（明显）')) : '未滴加 KSCN'))`,
      label: 'KSCN 检验结果',
      desc: '按显色强度 A = c(Fe³⁺)/50 分档：A < 0.5 mmol/L 不变红，0.5–25 mmol/L 微红，≥ 25 mmol/L 变红',
      precision: 1,
    },
    ions: {
      expr: `(${ST}==0 ? '—（沉淀站不读离子浓度）' : ('Fe³⁺ ' + ${C3} + ' mmol/L · Fe²⁺ ' + ${C2} + ' mmol/L'))`,
      label: '铁离子浓度',
      unit: 'mmol/L',
      desc: 'c(Fe³⁺) 与 c(Fe²⁺) 的浓度（检验站 Fe²⁺ 50、转化站 75/50、检铁站 30 mmol/L 总量）',
      precision: 1,
    },
  },
  events: [
    {
      key: 'targetHit',
      expr: '(${ST}==2)*(fe==1)*(cl2==0)*(kscn==1)*(phi<=0.5)',
      threshold: 1,
      type: 'threshold',
      message: '考核达标：③ 转化站加过量铁粉，三价铁分数 φ ≤ 0.5 %、KSCN 不变红，保持 15 s',
    },
    {
      key: 'misCl2',
      expr: '(${ST}==2)*(fe==1)*(cl2==1)',
      threshold: 1,
      type: 'critical',
      message: '误加氯水：Fe²⁺ 被氧化回 Fe³⁺（φ 回到 100 %），KSCN 又变红 → 把氯水关掉',
    },
    {
      key: 'filterFe',
      expr: '(${ST}==2)*(fe==0)',
      threshold: 1,
      type: 'critical',
      message: '铁粉被滤掉：过量铁粉不再把 Fe³⁺ 压成 Fe²⁺，φ 回到 100 %，KSCN 又变红',
    },
    {
      key: 'acidTest',
      expr: '(${ST}==3)*(hno3==1)',
      threshold: 1,
      type: 'phase_change',
      message: '加少量稀硝酸：菠菜滤液里的 Fe²⁺ 被氧化成 Fe³⁺，KSCN 由不变红（强度 0.03）变红（强度 0.60）',
    },
    {
      key: 'openOxidation',
      expr: '(${ST}==0)*(seal==0)*(t>=10)',
      threshold: 1,
      type: 'phase_change',
      message: '敞口静置：白色 Fe(OH)₂ 被氧化成灰绿色 / 红褐色 Fe(OH)₃（10 s 18.1 %、45 s 59.3 %、120 s 90.9 %）',
    },
    {
      key: 'sealAir',
      expr: '(${ST}==0)*(seal==1)',
      threshold: 1,
      type: 'custom',
      message: '隔绝空气：氧化被抑制（60 s 只有 4.7 %、120 s 9.2 %），沉淀仍是白色',
    },
  ],
  warnings: [
    '默认工况：① 沉淀站、敞口静置 0 s → φ = 0.0 %、沉淀白色（刚滴 NaOH 的 FeSO₄ 管）。',
    '四个工位：① 沉淀站（氧化）、② 检验站（KSCN）、③ 转化站（铁粉 / 氯水）、④ 检铁站（菠菜滤液 + 稀硝酸）。',
    '单位口径：φ 用 %，铁离子浓度用 mmol/L（教材写 50/0、0/75、75/0 mmol/L）。',
    'KSCN 显色阈值按源码 A = c(Fe³⁺)/0.05 mol/L：< 0.05 不变红、0.05–0.5 微红、≥ 0.5 变红。',
    '沉淀颜色分界按源码 12 % / 55 %，不是教材常见的口算值；教材只给颜色与现象，φ 为课件设定量。',
  ],
};
