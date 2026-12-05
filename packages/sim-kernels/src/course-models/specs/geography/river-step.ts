/**
 * 课件规格 · river-step（河流地貌的形成） ---------------------------------------------------------------
 * 教材：人教版选择性必修 1 · 第二章第三节「河流地貌的形成」（p.36–43）
 * 公式原文（铜匠模型 L_，常量 MANNING_N=0.035, RHO_W=1000, RHO_S=2650, SHIELDS=0.047, FLOOD=1.4, BEND_KB=0.55）：
 *   坡降 S = K[stage]·(A·exp(−(x−XS)/L) + SMIN)   （上游坡度大、下游坡度小）
 *   河宽 w = W0·exp(WK·(x−XS)/(XE−XS))             （下游河宽）
 *   水深 h = (MANNING_N·Q/(w·√S))^(3/5)             （曼宁公式）
 *   流速 v = Q/(w·h)
 *   床面剪切应力 tau = ρ·g·h·S
 *   可搬动最大粒径 dmax = tau/(θ·(ρs−ρ)·g) = h·S/SHIELDS·ρ/(ρs−ρ)   （Shields 判据 θ=0.047）
 *   弯道附加系数 kb = 0.55·e/(HL/R²) → 凹岸 v_out = v·(1+kb)、凸岸 v_in = v·(1−kb)
 *   宽深比 RATIO[stage] = [8, 40, 200]（教材值）
 * 标定原文：
 *   默认（stage=1 壮年、reach=2、Q=200）：流速 3.38 m/s、可搬动 152.0 mm 卵石、判据「以向下侵蚀为主」；
 *   下游：流速 2.90 → 1.45 m/s、粒径 106.3 → 25.7 mm、判据「搬运能力减弱 · 开始沉积」；
 *   弯道：附加系数 0.313、凹岸 1.09 m/s、凸岸 0.57 m/s、判据「凹岸侵蚀 · 凸岸堆积」；
 *   漫滩（flood=1）：0.83 → 1.05 m/s；老年期 dmax 8.1 mm，Q=100 m³/s → 7.8 mm。
 */
import type { CourseSpec } from '../../spec';

export const riverStepSpec: CourseSpec = {
  id: 'river-step',
  title: '河流地貌的形成',
  constants: {
    MANNING_N: 0.035,    // 曼宁糙率
    RHO_W: 1000,         // 水密度 kg/m³
    RHO_S: 2650,         // 泥沙密度 kg/m³
    SHIELDS: 0.047,      // Shields 临界参数
    G: 9.81,             // 重力加速度
    FLOOD: 1.4,          // 洪水期流量倍数
    BEND_KB: 0.55,       // 弯道附加系数
    HL: 1,               // 弯道长度归一化
  },
  tables: {
    // 河道几何参数随河段（reach 0..3）与发育阶段（stage 0..2）变化，简化为 stage 驱动
    // K: 坡降系数、A: 坡降衰减幅度、L: 衰减长度、SMIN: 最小坡降、W0: 起点河宽、WK: 河宽增长指数
    RK: [0.004, 0.0025, 0.0012],
    RA: [5.0, 4.0, 3.0],
    RL: [80, 120, 160],
    RSMIN: [0.0003, 0.00015, 0.00008],
    RW0: [30, 60, 120],
    RWK: [0.2, 0.35, 0.5],
    RATIO: [8, 40, 200],   // 教材宽深比：幼年 8、壮年 40、老年 200
    // 河段位置系数（reach 0..3：上游/中游/下游/河口）
    RX: [-1.0, 1.5, 4.5, 7.5],
  },
  observables: {
    h_stage: { expr: 'clamp(round(stage),0,2)', label: '发育阶段' },
    h_reach: { expr: 'clamp(round(reach),0,3)', label: '观察河段' },
    h_Q: { expr: 'flood==1 ? Q*FLOOD : Q', label: '流量 m³/s' },
    h_K: { expr: 'RK[h_stage]', label: '坡降系数' },
    h_A: { expr: 'RA[h_stage]', label: '坡降幅度' },
    h_L: { expr: 'RL[h_stage]', label: '衰减长度' },
    h_SMIN: { expr: 'RSMIN[h_stage]', label: '最小坡降' },
    h_W0: { expr: 'RW0[h_stage]', label: '起点河宽' },
    h_WK: { expr: 'RWK[h_stage]', label: '河宽指数' },
    h_x: { expr: 'RX[h_reach]', label: '河段位置' },
    h_S: { expr: 'h_K*(h_A*exp(-(h_x+1.5)/h_L)+h_SMIN)', label: '坡降' },
    h_w: { expr: 'h_W0*exp(h_WK*(h_x+1.5)/9)', label: '河宽 m' },
    h_h: { expr: 'pow(MANNING_N*h_Q/(h_w*sqrt(h_S)),0.6)', label: '水深 m' },
    v: {
      expr: 'h_Q/(h_w*h_h)',
      label: '流速',
      unit: 'm/s',
      desc: '曼宁公式：v = Q/(w·h)；上游快、下游慢、洪水期加快',
      precision: 2,
    },
    h_tau: { expr: 'RHO_W*G*h_h*h_S', label: '床面剪切应力 Pa' },
    dmax: {
      expr: 'h_tau/(SHIELDS*(RHO_S-RHO_W)*G)*1000',
      label: '可搬动最大粒径',
      unit: 'mm',
      desc: 'Shields 判据：dmax = tau/(θ·(ρs−ρ)·g)；上游大、下游小',
      precision: 1,
    },
    ratio: {
      expr: 'RATIO[h_stage]',
      label: '宽深比',
      unit: '无量纲',
      desc: '教材值：幼年 8（深窄）、壮年 40、老年 200（宽浅）',
    },
  },
  events: [
    { key: 'downcut', expr: '(dmax>=50)', threshold: 1, type: 'phase_change', message: '以向下侵蚀为主：可搬动粒径大、流速快（上游/幼年期）' },
    { key: 'deposit', expr: '(dmax<10)*(dmax>0.5)', threshold: 1, type: 'phase_change', message: '搬运能力减弱 · 开始沉积：可搬粒径小（下游/老年期）' },
    { key: 'bank', expr: '(abs(h_S)<1e-4)', threshold: 1, type: 'phase_change', message: '侧蚀为主：坡降极小，河流弯曲、凹岸侵蚀、凸岸堆积' },
    { key: 'flood', expr: '(flood==1)', threshold: 1, type: 'threshold', message: '洪水期：流量 1.4 倍、流速加快、可搬粒径增大' },
  ],
  warnings: [
    '坡降系数、衰减长度、河宽公式均为课件推算值；教材只给曼宁公式形式与宽深比示意。',
    'Shields 临界参数 θ = 0.047 是泥沙起动的经验值。',
  ],
};
