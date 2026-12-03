/**
 * 课件规格 · accel-force-step（实验：探究加速度与力、质量的关系）
 * ---------------------------------------------------------------------------
 * 教材：人教版物理必修第一册 第四章第二节「实验：探究加速度与力、质量的关系」p.88–93
 * 公式原文（铜匠 steps[].eq）：
 *   F = m_h·g；tanθ₀ = μ（μ = 0.020, θ₀ = 1.146°）；
 *   T = 4 × 0.02 s = 0.1 s；vₙ = (xₙ + xₙ₊₁)/(2T)，a = [(x₃+x₄) − (x₁+x₂)]/(4T²)；
 *   a = F/m，k_F = Σ(F·a)/ΣF²；k_R = Σ((1/m)·a)/Σ(1/m)²；a = F/m ∓ μ·g。
 * 标定原文（steps[].eqCal）：θ₀ = 1.146° · μ = 0.020；交流 50 Hz；
 *   v 0.4806 / 0.5611 / 0.6417 · Δx 8.06 mm · a 0.81。
 */

import type { CourseSpec } from '../../spec';

export const accelForceStepSpec: CourseSpec = {
  id: 'accel-force-step',
  title: '实验：探究加速度与力、质量的关系',
  constants: {
    /** 重力加速度（教材取值） */
    G: 9.8,
    /** 木板与纸带间动摩擦因数（eqCal 原文 μ = 0.020） */
    MU: 0.020,
    /** 打点计时器周期：4 × 0.02 s = 0.1 s（eq 原文） */
    T: 0.1,
  },
  tables: {
    /** 槽码个数 → 拉力 F（N）：eqCal「槽码 1→5 对应 F = 0.14/0.19/0.24/0.29/0.34 N」 */
    SLOT_F: [0, 0.14, 0.19, 0.24, 0.29, 0.34],
    /** 车上砝码块 → 小车质量 m（kg）：eqCal「0.310/0.360/0.410/0.610/0.860 kg」 */
    MASS: [0.310, 0.360, 0.410, 0.610, 0.860],
  },
  observables: {
    F: {
      expr: 'SLOT_F[slots]',
      label: '拉力 F',
      unit: 'N',
      desc: '槽码重力对小车的拉力（教材：拉力可认为与槽码所受重力相等）',
      formula: 'F = m_h·g',
    },
    m: {
      expr: 'MASS[weights]',
      label: '质量 m',
      unit: 'kg',
      desc: '小车与车上砝码的总质量，由天平读出',
      formula: 'm 由天平读',
    },
    a: {
      expr: 'F/m + (over==1 ? MU*G : (tilt==1 ? 0 : -MU*G))',
      label: '加速度 a',
      unit: 'm/s²',
      desc: '纸带求得的加速度；木板水平时受阻力、垫高平衡后为理想值、垫过头时阻力反向',
      formula: 'a = F/m ∓ μ·g',
    },
    dx: {
      expr: 'a*T*T*1000',
      label: '间距差',
      unit: 'mm',
      desc: '相邻两计数点间的纸带间距差（Δx = 8.06 mm 对应 a = 0.81 m/s²）',
      formula: 'Δx = a·T²（T = 0.1 s）',
    },
    state: {
      expr: "over==1 ? '垫过头' : (tilt==1 ? '已平衡阻力' : '木板水平')",
      label: '状态',
      unit: '',
      desc: '当前摩擦平衡状态',
    },
  },
  events: [
    {
      key: 'balanced',
      expr: 'tilt==1 && over==0 ? 1 : 0',
      threshold: 1,
      type: 'phase_change',
      message: '已用垫高 1.15°（tanθ₀ = μ = 0.020）平衡摩擦阻力，a = F/m 成立',
    },
    {
      key: 'overTilt',
      expr: 'over==1 ? 1 : 0',
      threshold: 1,
      type: 'critical',
      message: '木板垫过头 2.29°，阻力方向反向，a = F/m + μ·g',
    },
  ],
  warnings: [
    '本课按教材控制变量法建模：a = F/m（控制变量），与铜匠课件公式原文一致',
  ],
};
