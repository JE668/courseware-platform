/**
 * 课件规格 · tectonic-step（构造地貌的形成） ------------------------------------------------------------
 * 教材：人教版选择性必修 1 · 第二章第二节「构造地貌的形成」（p.26–32）
 * 公式原文（铜匠模型）：
 *   褶皱振幅 amp = 1.2 · squeeze
 *   轴部岩层高度 y(x) = 280 + amp·cos(2πx/400) − erode·(20 + 30·max(0, cos(2πx/400)))
 *   背斜轴部 hCrest = y(0)；向斜槽部 hTrough = y(200)；dh = hCrest − hTrough
 *   倒置判据 |dh| < 0.5 → 临界；dh < 0 → 倒置；倒置时间 t_inv = amp/15
 *   断层：fault=0 水平位移 → offset = slip；fault=1 倾斜（同层错开 = slip）；fault=2 垂直位移 → relief = throw
 * 标定原文：
 *   挤压力 50 → 100 %：振幅 60 → 120 m、曲率 ±14.8 → ±29.6 (10⁻³ m⁻¹)、背斜轴部 340 → 400 m、
 *   向斜槽部 220 → 160 m、高差 120 → 240 m；剥蚀 2.0 Ma → 高差 60 m、轴部剥蚀 100 m、两翼 40 m；
 *   4.0 Ma 高差 0（临界）、4.5 Ma −15 m（倒置）、轴部剥蚀 225 m、槽部 90 m；水平位移 slip 100 → 200 m
 * 建模说明：dh 由轴部/槽部剥蚀后的高度差给出；amp、dh、relief、offset 四个读数互不影响。
 */
import type { CourseSpec } from '../../spec';

export const tectonicStepSpec: CourseSpec = {
  id: 'tectonic-step',
  title: '构造地貌的形成',
  constants: {
    AMP_K: 1.2,
    WAVELEN: 400,
    ERODE_BASE: 20,
    ERODE_AMP: 30,
    INVERT_TOL: 0.5,
  },
  observables: {
    amp: {
      expr: 'AMP_K*squeeze',
      label: '褶皱振幅',
      unit: 'm',
      desc: 'amp = 1.2·squeeze；背斜轴部到向斜槽部的高度差的一半',
      precision: 1,
    },
    h_erodeCrest: { expr: 'erode*(ERODE_BASE+ERODE_AMP)', label: '轴部累积剥蚀 m' },
    h_erodeTrough: { expr: 'erode*ERODE_BASE', label: '槽部累积剥蚀 m' },
    h_crest: { expr: '280+amp-erode*(ERODE_BASE+ERODE_AMP)', label: '背斜轴部高度 m' },
    h_trough: { expr: '280-amp-erode*ERODE_BASE', label: '向斜槽部高度 m' },
    dh: {
      expr: 'h_crest-h_trough',
      label: '背斜轴部 − 向斜槽部',
      unit: 'm',
      desc: '正数表示背斜仍高于向斜（未倒置）；接近 0 是倒置临界；负数表示已倒置',
      precision: 1,
    },
    relief: {
      expr: '(fault==2 ? throw : 0)',
      label: '岩块高差',
      unit: 'm',
      desc: '垂直位移断层形成的断块山相对高度，等于断层落差',
      precision: 1,
    },
    offset: {
      expr: '(fault==0 ? slip : 0)',
      label: '同层错开量',
      unit: 'm',
      desc: '水平位移断层使同一岩层在断面两侧错开的距离',
      precision: 1,
    },
  },
  events: [
    { key: 'invertCritical', expr: '(abs(dh)<=INVERT_TOL)', threshold: 1, type: 'phase_change', message: '倒置临界：背斜轴部与向斜槽部齐平（dh ≈ 0），继续剥蚀就会倒置' },
    { key: 'inverted', expr: '(dh<0)', threshold: 1, type: 'critical', message: '地形倒置：背斜轴部被剥蚀到低于向斜槽部，原来的背斜反而成谷' },
    { key: 'horizFault', expr: '(fault==0)', threshold: 1, type: 'phase_change', message: '水平位移断层：同层被错开 slip 距离，褶皱读数不变' },
    { key: 'vertFault', expr: '(fault==2)', threshold: 1, type: 'phase_change', message: '垂直位移断层：上升块成山、下降块成谷，高差等于落差' },
  ],
  warnings: [
    '振幅、剥蚀、断层三种读数互相独立；倒置临界 t_inv = amp/15 Ma。',
    '曲率 ±1.2·squeeze·(2π/400)²·1000 (10⁻³ m⁻¹)，教材只给方向结论。',
  ],
};
