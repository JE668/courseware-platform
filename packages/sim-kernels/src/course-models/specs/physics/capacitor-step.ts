/**
 * 课件规格 · capacitor-step（观察电容器的充放电）
 * ---------------------------------------------------------------------------
 * 教材：人教版物理必修第三册 第十章第 4 节（必做实验 8：观察电容器的充放电）
 * 公式原文（铜匠 steps[].eq）：
 *   C = q / u_C；i = (U − u_C) / R；i = − u_C / R；q = q₀ + S（S = ∫ i dt）；
 *   τ_chg / τ_dis = r / R；C = q / u_C（q-u 图的斜率）；q = C·U（与 R 无关）；
 *   C′ = C·(1 + δ_C) · 铭牌 ≠ 实测；
 *   |i(0)| ≤ 6.67 mA · q/u_C ≥ 900 μF · |i(0)|·R ≥ 2.0 V。
 * 标定原文（steps[].eqCal）：U 8.0 V · R 3.3 kΩ · C 470 μF · 开关断开；
 *   R 3.3 kΩ · u_C0 8.00 V · τ 1.55 s；格 0.4 s × 0.2 mA = 0.08 mC · 45 格；
 *   r 0.2 kΩ · R 3.3 kΩ · 比值 0.0606；C 470 μF · U 8.0 V · 记 5 行 · 过原点拟合；
 *   铭牌 470 μF · 真值 454.19 μF · 实测 456 μF。
 */

import type { CourseSpec } from '../../spec';

export const capacitorStepSpec: CourseSpec = {
  id: 'capacitor-step',
  title: '观察电容器的充放电',
  constants: {
    /** 铭牌电容 470 μF（eqCal「C 470 μF · U 8.0 V · 记 5 行 · 过原点拟合」） */
    C_NOMINAL: 470,
    /** 真实器材电容真值 454.19 μF（eqCal「铭牌 470 μF · 真值 454.19 μF · 实测 456 μF」） */
    C_TRUE_REAL: 454.19,
    /** 真实器材电阻 3.3598 kΩ（eqCal「真实档 C′=454.19 μF R′=3.3598 kΩ τ=1.53 s」） */
    R_TRUE_REAL: 3.3598,
    /** 图10.4-2甲 充电支路串联电阻 r = 0.2 kΩ（eqCal「r 0.2 kΩ · R 3.3 kΩ · 比值 0.0606」） */
    R_SENSE: 0.2,
    /** 图10.4-2甲 充放电时间常数之比 0.0606（eqCal「比值 0.0606」） */
    TAU_RATIO: 0.0606,
    /** 标称时间常数 τ = 1.55 s（eqCal「R 3.3 kΩ · u_C0 8.00 V · τ 1.55 s」） */
    TAU_NOM: 1.55,
    /** 充满 5τ 时的电荷量 3.73 mC（eqCal「5τ=7.75 s u_C=7.95 V i=0.02 mA q=3.73 mC」） */
    Q_FULL: 3.73,
  },
  observables: {
    iShown: {
      expr:
        'closed==0 ? 0 : (side==0 ? (U-uC)/(1000*(fig1==1 ? (real==1 ? R_TRUE_REAL : R) : R_SENSE)) : -uC/(1000*(real==1 ? R_TRUE_REAL : R)))',
      label: '电流 i',
      unit: 'A',
      desc: '毫安表读数：充电 i = (U − u_C)/R，断开时为 0；默认工况（总开关断开）为 0 A',
      formula: 'i = (U − u_C) / R；i = − u_C / R',
    },
    uC: {
      expr:
        'closed==0 ? 0 : (side==0 ? U*(1-exp(-time/(1000*(fig1==1 ? (real==1 ? R_TRUE_REAL : R) : R_SENSE)*(real==1 ? C_TRUE_REAL : C)))) : U*exp(-time/(1000*(real==1 ? R_TRUE_REAL : R)*(real==1 ? C_TRUE_REAL : C))))',
      label: '电容器电压 u_C',
      unit: 'V',
      desc: '电容两端电压：充电按 τ = R·C 指数上升，放电从 8.00 V 按 τ = R·C 指数下降；默认工况（总开关断开）为 0 V',
      formula: 'i = (U − u_C) / R；i = − u_C / R（τ = R·C）',
    },
    q: {
      expr: '(real==1 ? C_TRUE_REAL : C)*U/1000',
      label: '电荷量 q',
      unit: 'mC',
      desc: '充满（5τ ≈ 7.75 s）后电容器的电荷量：与 R 无关；教材读数 3.73 mC（45 格 × 0.08 mC = 3.60 mC 偏小 3.6 %）',
      formula: 'q = C·U（与 R 无关）',
    },
    c: {
      expr: 'real==1 ? C_TRUE_REAL : C',
      label: '电容 C',
      unit: 'μF',
      desc: '由 q-u 图斜率得到的电容：默认铭牌 470 μF，真实器材真值 454.19 μF（实测读数 456 μF，铭牌 ≠ 实测）',
      formula: 'C = q / u_C（q-u 图的斜率）',
    },
  },
  events: [
    {
      key: 'overCurrent',
      expr: 'abs(iShown)',
      threshold: 0.00667,
      type: 'critical',
      message: '|i(0)| 已达 6.67 mA：超出电流表量程（考核要求 |i(0)| ≤ 6.67 mA，且 |i(0)|·R ≥ 2.0 V）',
    },
    {
      key: 'capacityEnough',
      expr: 'c',
      threshold: 900,
      type: 'threshold',
      message: 'q/u_C ≥ 900 μF：电容选择满足考核要求（如 8.0 V / 2.2 kΩ / 1000 μF 是一组解）',
    },
    {
      key: 'charged',
      expr: 'closed==1 && side==0 ? uC/U : 0',
      threshold: 0.95,
      type: 'phase_change',
      message: '充电完成（5τ ≈ 7.75 s，u_C = 7.95 V、i = 0.02 mA）：q = C·U = 3.73 mC',
    },
  ],
  warnings: [
    'C = q / u_C：q-u 图的斜率就是电容',
    'q = C·U（与 R 无关），换 C 220 μF 后面积变 1.75 mC、斜率变 0.2200 mC/V',
    'τ_chg / τ_dis = r / R = 0.0606（图10.4-2甲：充电经 0.2 kΩ 支路，τ_chg = 0.09 s）',
    'C′ = C·(1 + δ_C)：铭牌 ≠ 实测（真实器材真值 454.19 μF、实测 456 μF）',
  ],
};
