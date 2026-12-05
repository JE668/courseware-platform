/**
 * 课件规格 · thermal-step（热力环流） -------------------------------------------------------------------
 * 教材：人教版必修第一册 · 第二章第二节「大气受热过程和热力环流」（p.40–43）
 * 公式原文（铜匠模型 Mu）：
 *   冷侧均温 e = 288.15 − 0.0065·500 = 284.9 K；热侧均温 n = 288.15 + dT − 0.0065·500 K
 *   标高 hs = 287.05·T/9.80665   （虚拟温度 → 位势高度换算）
 *   地面气压 a = 1013.25·o_hot/o_cold，其中 o = hs·(1−exp(−1000/hs))   （1000 m 气柱气压占比）
 *   高空气压 u = 1013.25·exp(−1000/hs_cold)；f = a·exp(−1000/hs_hot)
 *   地面气压差 dP = |a − 1013.25|；气压梯度 grad = dP/(200 km) · 100
 *   地面风速 u = 0.35·sqrt(9.80665·1000·dT/e)
 *   等压面高度 zCross = log(a/1013.25)/(1/r − 1/s)   （近地面/高空等压面交叉高度）
 * 标定原文：
 *   dT=5 K → 风速 4.6 m/s、气压差 1.03 hPa；A 上空 899.70 hPa、B/C 上空 898.75 hPa（差 0.95）；
 *   近地面 A 1012.22 hPa、B/C 1013.25 hPa（差 1.03）；等压面 A 处低 8.1 m、高空高 8.7 m；
 *   近地面 B/C→A、高空 A→B/C；温差 5 → 7.5 K：压差 2.02 hPa、梯度 5.1 → 10.1 hPa/100km、
 *   风速 4.6 → 6.5 m/s、下凹 8.1 → 16.3 m；夜晚不算；城区环内浓度 45 %、环外 8 %（风速 3.6 m/s）。
 */
import type { CourseSpec } from '../../spec';

export const thermalStepSpec: CourseSpec = {
  id: 'thermal-step',
  title: '热力环流',
  constants: {
    LAPSE: 0.0065,       // 气温直减率 K/m
    REF_H: 500,          // 参考高度 m
    T0: 288.15,          // 海平面标准温度 K
    VIRT_K: 287.05,      // 比气体常数（湿空气）
    G: 9.80665,          // 重力加速度
    P0: 1013.25,         // 标准海平面气压 hPa
    REF_DEPTH: 1000,     // 气柱深度 m
    U_K: 0.35,           // 风速系数
    ISO_NEAR: 1010,      // 近地面等压面 hPa
    ISO_UP: 900,         // 高空等压面 hPa
    ISO_EXAG: 18,        // 等压面形变放大倍数
  },
  observables: {
    h_dT: { expr: 'dT', label: '冷热温差 K' },
    h_e: { expr: 'T0-LAPSE*REF_H', label: '冷侧均温 K' },
    h_n: { expr: 'T0+h_dT-LAPSE*REF_H', label: '热侧均温 K' },
    h_hsCold: { expr: 'VIRT_K*h_e/G', label: '冷侧标高' },
    h_hsHot: { expr: 'VIRT_K*h_n/G', label: '热侧标高' },
    h_oCold: { expr: 'h_hsCold*(1-exp(-REF_DEPTH/h_hsCold))', label: '冷侧气柱占比' },
    h_oHot: { expr: 'h_hsHot*(1-exp(-REF_DEPTH/h_hsHot))', label: '热侧气柱占比' },
    h_pHotSfc: { expr: 'P0*h_oHot/h_oCold', label: '热侧地面气压 hPa' },
    h_pColdSfc: { expr: 'P0', label: '冷侧地面气压 hPa' },
    h_pColdUp: { expr: 'P0*exp(-REF_DEPTH/h_hsCold)', label: '冷侧高空气压 hPa' },
    h_pHotUp: { expr: 'h_pHotSfc*exp(-REF_DEPTH/h_hsHot)', label: '热侧高空气压 hPa' },
    dP: {
      expr: 'abs(h_pHotSfc-P0)',
      label: '地面气压差',
      unit: 'hPa',
      desc: '热力环流驱动力：dP = |p_hot − p_cold|；dP 越大环流越强',
      precision: 2,
    },
    grad: {
      expr: 'dP/(200/100)',
      label: '水平气压梯度',
      unit: 'hPa/(100 km)',
      desc: '气压差除以水平距离（设 200 km）',
      precision: 2,
    },
    u: {
      expr: 'U_K*sqrt(G*REF_DEPTH*h_dT/h_e)',
      label: '地面风速',
      unit: 'm/s',
      desc: '热力环流形成的近地面风速；城区热岛可加强到 3.6 m/s',
      precision: 2,
    },
    h_zCross: { expr: 'log(h_pHotSfc/P0)/(1/h_hsHot-1/h_hsCold)', label: '等压面交叉高度 m' },
    dir: {
      expr: '(night==1 ? "夜间：陆→海（山谷风反相）" : (site==1 ? "城区→郊区（热岛环流）" : "近地面 B/C→A、高空 A→B/C"))',
      label: '环流方向',
      unit: '无量纲',
      desc: '近地面由冷（高压）吹向热（低压），高空相反；夜晚山谷风反相、城区形成热岛环流',
    },
  },
  events: [
    { key: 'strongCirc', expr: '(h_dT>=7.5)', threshold: 1, type: 'threshold', message: '强热力环流：温差 ≥ 7.5 K、风速 ≥ 5.6 m/s、等压面形变 ≥ 16 m' },
    { key: 'night', expr: '(night==1)', threshold: 1, type: 'phase_change', message: '夜间：陆冷海热 → 近地面陆→海（山谷风反相）' },
    { key: 'urban', expr: '(site==1)', threshold: 1, type: 'phase_change', message: '城区热岛：环内污染物浓度 45 %、环外 8 %，近地面郊区→城区' },
  ],
  warnings: [
    '气柱深度 1000 m、参考高度 500 m 是课件设定值，教材只给热力环流原理。',
    'dP 与 grad 数值口径略有不同（grad 按 200 km 归一化，dP 为原始气压差）。',
  ],
};
