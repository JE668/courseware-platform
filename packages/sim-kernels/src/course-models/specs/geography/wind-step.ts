/**
 * 课件规格 · wind-step（大气的水平运动——风） -----------------------------------------------------------
 * 教材：人教版必修第一册 · 第二章第二节「大气的水平运动——风」（p.38–40）
 * 公式原文（铜匠模型 Rs）：
 *   水平气压梯度 grad = Δp / d = 2/(d/100)  hPa/(100 km)   （相邻等压线差 2 hPa）
 *   科氏参数 f = 2·Ω·sin(lat)，Ω = 7.292×10⁻⁵ s⁻¹
 *   摩擦系数 k = fric · f
 *   风速 v = G / sqrt(f² + k²)，其中梯度力 G = 200/(d·1000)/1.2  m·s⁻²
 *   风向与等压线夹角 alpha = atan2(k, f)；与纬线夹角 theta = 90° − alpha
 *   南半球（hemi=0）镜像：偏向力反向，风速与夹角大小不变
 * 标定原文：
 *   d=200 km, fric=0.6 → 梯度 1.0 hPa/(100 km)、风速 7.6 m/s、夹角 31°
 *   d=100 km, fric=0.6 → 梯度 2.0、风速 17.8 m/s、夹角 31°
 *   d=200 km, fric=0   → 风速 8.9 m/s、夹角 0°（高空风平行等压线）
 *   d=300 km, fric=0.6 → 梯度 0.7、风速 5.1 m/s
 *   40°N 科氏参数 f = 9.4×10⁻⁵ s⁻¹
 */
import type { CourseSpec } from '../../spec';

export const windStepSpec: CourseSpec = {
  id: 'wind-step',
  title: '大气的水平运动——风',
  constants: {
    DP: 2,                 // 相邻等压线气压差 hPa
    OMEGA: 7.292e-5,       // 地球自转角速度 rad/s
    LAT: 40,               // 参考纬度（北半球 40°N）
    SA: 0.01745,           // 度 → 弧度
    G_K: 1.2,              // 梯度力归一化系数
    G_NUM: 200,
  },
  observables: {
    h_d: { expr: 'clamp(d,100,300)', label: '等压线间距 km' },
    h_lat: { expr: '(hemi==1 ? LAT : -LAT)', label: '带符号纬度' },
    h_fric: { expr: 'clamp(fric,0,2)', label: '摩擦系数' },
    grad: {
      expr: 'DP/(h_d/100)',
      label: '水平气压梯度',
      unit: 'hPa/(100 km)',
      desc: '相邻两条等压线气压差 2 hPa 除以间距',
      precision: 2,
    },
    h_f: { expr: '2*OMEGA*sin(h_lat*SA)', label: '科氏参数 s⁻¹' },
    h_k: { expr: 'h_fric*h_f', label: '摩擦系数（含科氏）' },
    h_G: { expr: 'G_NUM/(h_d*1000)/G_K', label: '水平气压梯度力 m·s⁻²' },
    v: {
      expr: 'h_G/sqrt(h_f*h_f+h_k*h_k)',
      label: '风速',
      unit: 'm/s',
      desc: '梯度力、偏向力、摩擦力三力平衡时的实际风速',
      precision: 2,
    },
    alpha: {
      expr: 'atan2(h_k,h_f)/SA',
      label: '风向与等压线夹角',
      unit: '°',
      desc: '无摩擦 0°（高空风平行等压线）、有摩擦时斜穿等压线',
      precision: 1,
    },
    theta: {
      expr: '90-alpha',
      label: '风向与纬线夹角',
      unit: '°',
      desc: '地转风 90°（平行等压线、垂直纬线）',
      precision: 1,
    },
  },
  events: [
    { key: 'geostrophic', expr: '(h_fric==0)', threshold: 1, type: 'phase_change', message: '高空风（无摩擦）：梯度力与偏向力平衡，风向平行等压线' },
    { key: 'surface', expr: '(h_fric>=0.5)', threshold: 1, type: 'phase_change', message: '近地面风：三力平衡，风向斜穿等压线、由高压指向低压' },
    { key: 'denseIso', expr: '(h_d<=140)', threshold: 1, type: 'threshold', message: '等压线密集（间距 ≤ 140 km）：气压梯度大、风速强' },
  ],
  warnings: [
    '南半球（hemi=0）只镜像方向，风速与夹角大小不变。',
    '梯度力 G = 200/(d·1000)/1.2 是课件设定值，不是教材原始公式。',
  ],
};
