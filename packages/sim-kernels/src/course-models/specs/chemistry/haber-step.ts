/**
 * 课件规格 · haber-step（合成氨：化学反应的调控）
 * ---------------------------------------------------------------------------
 * 教材：人教版 选择性必修1 第二章第四节「化学反应的调控」（p.46）
 *
 * 公式原文：N₂ + 3H₂ ⇌ 2NH₃（450 ℃、25 MPa → 26.8 t/h）
 *
 * 标定原文：
 *   参考工况 450 ℃ / 25 MPa / r = 2.8 → 产率 26.8 t/h、平衡含量 31.7 %、利用率 97.0 %
 *   P 25 → 10 MPa：平衡含量 31.7 → 16.3 %、产率 26.8 → 11.8 t/h
 *   T 400（压力 30 MPa）：46.9 %、12.9 t/h；T 500（压力 30 MPa）：26.4 %、33.0 t/h
 *   关循环：利用率 97.0 → 33.4 %，产率 26.8 → 约 11 t/h
 *   关净化：触媒活性随运行时间下降且回不到 100 %（永久中毒）
 *   考核：产率 ≥ 24 t/h 保持 15 s；越过 640 ℃ 或 38 MPa 触发事故
 *
 * 建模说明：
 *   1. 平衡含量与产率都以参考工况为基点，对 P、T 做线性 / 二次修正（拟合上面三组标定）。
 *   2. 氢氮比偏离理论值 2.8 时，平衡含量、产率、利用率按经验折减。
 *   3. 触媒活性：未净化时随运行时间衰减且有下限（永久中毒），未装触媒时取 0.4。
 */
import type { CourseSpec } from '../../spec';

/** NH₃ 平衡含量（%）：压力升高↑、温度升高↓ */
const XEQ_BASE = '(31.7 + 1.0267*(P-25) - 0.205*(T-450) - 7.32e-5*(T-450)*(T-450))';
/** 氨产率（t/h） */
const RATE_BASE = '(26.8 + (P-25) + 0.201*(T-450) - 3.54e-3*(T-450)*(T-450))';
/** 触媒活性（0~1） */
const ACT = '(cat==1 ? (purify==1 ? 1 : max(0.5, 1-time/300)) : 0.4)';

export const haberStepSpec: CourseSpec = {
  id: 'haber-step',
  title: '合成氨：化学反应的调控',
  constants: {
    R_STOICH: 2.8,
  },
  observables: {
    rate: {
      expr: `${RATE_BASE}*(cat==1 ? (0.4+0.6*${ACT}) : 0.05)*(1-0.08*abs(r-R_STOICH))`,
      label: '氨产率',
      unit: 't/h',
      desc: '四段触媒床层的氨产率',
      formula: 'rate = [26.8 + (P−25) + 0.201(T−450) − 3.54×10⁻³(T−450)²]·f(触媒)·f(氢氮比)',
      precision: 3,
    },
    xeq: {
      expr: `${XEQ_BASE}*(1-0.03*abs(r-R_STOICH))`,
      label: 'NH₃ 平衡含量',
      unit: '%',
      desc: '出塔气中 NH₃ 的平衡含量',
      formula: 'x_eq = 31.7 + 1.0267(P−25) − 0.205(T−450) − 7.32×10⁻⁵(T−450)²',
      precision: 3,
    },
    util: {
      expr: '(rec==1 ? 97 : 33.4)*(1-0.04*abs(r-R_STOICH))',
      label: '原料利用率',
      unit: '%',
      desc: '投用循环时 97.0 %，切断循环时降到 33.4 %',
      precision: 3,
    },
    act: {
      expr: ACT,
      label: '触媒活性',
      desc: '1 = 活性正常；未净化时随运行时间永久下降（中毒）；未装触媒时 0.4',
      precision: 3,
    },
  },
  events: [
    {
      key: 'targetHit',
      expr: '(rate>=24)*(T<640)*(P<38)',
      threshold: 1,
      type: 'threshold',
      message: '考核达标：产率 ≥ 24 t/h，保持 15 s（温度须低于 640 ℃、压力低于 38 MPa）',
    },
    {
      key: 'overheat',
      expr: 'T>=560',
      threshold: 1,
      type: 'critical',
      message: '床层温度 ≥ 560 ℃：风险指数抬头（越过 500 ℃ 触媒床层亮红）',
    },
    {
      key: 'accident',
      expr: '(T>=640)+(P>=38)',
      threshold: 1,
      type: 'critical',
      message: '越过 640 ℃ 或 38 MPa：合成塔事故',
    },
    {
      key: 'noRecycle',
      expr: 'rec==0',
      threshold: 1,
      type: 'phase_change',
      message: '切断循环：原料利用率 97.0 % → 33.4 %，产率掉到约 11 t/h',
    },
    {
      key: 'noPurify',
      expr: 'purify==0',
      threshold: 1,
      type: 'phase_change',
      message: '原料气未净化（含硫）：触媒活性随运行时间下降且回不到 100 %（永久中毒）',
    },
    {
      key: 'noCatalyst',
      expr: 'cat==0',
      threshold: 1,
      type: 'phase_change',
      message: '未装铁触媒：产率只剩约 5 %，平衡含量不受影响',
    },
  ],
  warnings: [
    '默认工况：T = 450 ℃、P = 25 MPa、r = 2.8、已装触媒 / 已净化 / 已投用循环 → 产率 26.8 t/h、平衡含量 31.7 %、利用率 97.0 %、触媒活性 1。',
    '单位口径：氨产率单位是 t/h（observables.schema.json 原误标 %）。',
    'T 400 ℃ / P 30 MPa 与 T 500 ℃ / P 30 MPa 两组标定里，压力是被切到 30 MPa 后再调温度的，模型按「先定 P 再定 T」解释。',
    '氢氮比偏离理论值 2.8 时按经验折减（教材未给定量关系，属建模假设）：平衡含量 −3 %/单位偏差、产率 −8 %/单位偏差、利用率 −4 %/单位偏差。',
    '未净化时的触媒活性用 1 − t/300 表示永久中毒，下限 0.5（教材未给数值，属建模假设）。',
  ],
};
