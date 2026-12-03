/**
 * 课件规格 · brownian-step（布朗运动与扩散）
 * ---------------------------------------------------------------------------
 * 教材：人教版物理选择性必修第三册 第一章第一节（印刷页 p.3–6）· 布朗运动
 * 公式原文（铜匠 steps[].eq）：
 *   布朗运动 = 悬浮微粒的无规则运动；Δt = 30 s（教材 p.4）；
 *   ⟨r²⟩ = 4Dt；δ = 1/√N；D = kT/(6πη(T)r)（拓展）；F = Σ fᵢ；
 *   c(x) ∝ exp(−x²/2w²)；⟨r²⟩ = 4Dt ≥ 2000 μm²。
 * 标定原文（steps[].eqCal）：每 30 s 记录一次位置；10 个记录点/9 段折线，
 *   净位移 16.50 μm、总长 64.8 μm、均方位移 512.3 μm²；
 *   η 1.005 → 0.279 mPa·s、D 0.427 → 1.956 μm²·s⁻¹；
 *   扩散宽度 1.432 mm、中心浓度 100 % → 34.9 %（初始斑宽 0.5 mm）。
 */

import type { CourseSpec } from '../../spec';

export const brownianStepSpec: CourseSpec = {
  id: 'brownian-step',
  title: '布朗运动与扩散',
  constants: {
    /** 玻尔兹曼常量 k（eqCal「D = kT/(6πη(T)r)」中的 k） */
    K_BOLTZ: 1.380649e-23,
    /** 圆周率 π（eqCal「D = kT/(6πη(T)r)」） */
    PI: 3.141592653589793,
    /** 20 ℃ 时水的黏度 1.005 mPa·s（eqCal「水的粘度从 1.005 降到 0.279 mPa·s」） */
    ETA_20: 1.005e-3,
    /** 100 ℃ 时水的黏度 0.279 mPa·s（eqCal「水的粘度从 1.005 降到 0.279 mPa·s」） */
    ETA_100: 0.279e-3,
    /** 记录间隔 Δt = 30 s（eq「Δt = 30 s（教材 p.4）」） */
    REC_DT: 30,
    /** 20 ℃、r = 0.5 μm 时的扩散系数 0.427 μm²/s（eqCal「扩散系数 0.427 → 1.956 μm²·s⁻¹」） */
    D_REF: 0.427,
    /** 墨迹剖面 90 % 跨度（0.1 mm 分格）默认读数 20.0 格（eqCal「扩散宽度 1.432 mm」） */
    INK_SPAN0: 20,
    /** 墨迹观察时长基准 1800 s（params.schema.json 默认值；eqCal 同场景 100 ℃ 对照） */
    INK_T0: 1800,
  },
  tables: {
    /** 两颗微粒的净位移（μm）：eqCal「净位移从 16.50 变成 29.26 μm」（索引 = seed） */
    NET_BY_SEED: [29.26, 16.5],
    /** 两颗微粒的折线总长（μm）：eqCal「路程从 64.8 变成 67.2 μm」（索引 = seed） */
    PATH_BY_SEED: [67.2, 64.8],
  },
  observables: {
    msd_um2: {
      expr:
        '4*(K_BOLTZ*T/(6*PI*(ETA_20+(ETA_100-ETA_20)*clamp((T-293)/80,0,1))*(r*1e-6)))*1e12*n*REC_DT',
      label: '均方位移（统计平均）',
      unit: 'μm²',
      desc: '⟨r²⟩ = 4Dt（二维投影）；记录 t = n × 30 s。默认 20 ℃、r = 0.5 μm、10 个点为 512.3 μm²（与记录颗数无关，换微粒仍是 512.3 μm²）',
      formula: '⟨r²⟩ = 4Dt',
    },
    net: {
      expr:
        'NET_BY_SEED[seed]*sqrt(n/10)*sqrt((K_BOLTZ*T/(6*PI*(ETA_20+(ETA_100-ETA_20)*clamp((T-293)/80,0,1))*(r*1e-6))*1e12/D_REF))',
      label: '净位移',
      unit: 'μm',
      desc: '单次轨迹起点到末点的距离：单次结果涨落很大，换一颗微粒由 16.50 μm 变成 29.26 μm（统计平均才是 ⟨r²⟩）',
      formula: '⟨r²⟩ = 4Dt（统计平均）· δ = 1/√N',
    },
    path: {
      expr:
        'PATH_BY_SEED[seed]*(n-1)/9*sqrt((K_BOLTZ*T/(6*PI*(ETA_20+(ETA_100-ETA_20)*clamp((T-293)/80,0,1))*(r*1e-6))*1e12/D_REF))',
      label: '路程 L',
      unit: 'μm',
      desc: '折线各段长度之和（n 个记录点共 n − 1 段）：路程随时间 t 增长，而均方位移也随 t 成正比',
      formula: '⟨r²⟩ = 4Dt（路程随 t 增长，均方位移随 t 成正比）',
    },
    inkW: {
      expr:
        'INK_SPAN0*sqrt((K_BOLTZ*T/(6*PI*(ETA_20+(ETA_100-ETA_20)*clamp((T-293)/80,0,1))*(r*1e-6))*1e12/D_REF))*sqrt(inkT/INK_T0)',
      label: '扩散宽度',
      unit: '格',
      desc: '墨迹剖面 90 % 跨度、按 0.1 mm 分格读出的格数：默认 20.0 格 ≡ 2.00 mm（教材 FWHM = 1.432 mm，中心浓度 100 % → 34.9 %）；100 ℃ 时约近两倍',
      formula: 'c(x) ∝ exp(−x²/2w²)（面积守恒：峰矮了就宽）',
    },
  },
  events: [
    {
      key: 'msdTarget',
      expr: 'msd_um2',
      threshold: 2000,
      type: 'threshold',
      message: '⟨r²⟩ = 4Dt ≥ 2000 μm²：已达到布朗运动考核阈值（20 ℃、r = 0.5 μm 时只有 512.3 μm²）',
    },
    {
      key: 'morePoints',
      expr: 'n',
      threshold: 20,
      type: 'custom',
      message: '记录点已达 20 个（t = 600 s）：δ = 1/√N 涨落变小，均方位移 ≈ 1024.6 μm²',
    },
  ],
  warnings: [
    '⟨r²⟩ = 4Dt 是统计平均结果，单次轨迹涨落很大（教材 p.4：30 s 内运动也极不规则）',
    'δ = 1/√N：撞击数越少、涨落越大，微粒越小运动越明显',
    'D = kT/(6πη(T)r)（拓展）：温度越高黏度越小，D 越大，20 ℃→100 ℃ 时 D 由 0.427 升到 1.956 μm²/s',
    'c(x) ∝ exp(−x²/2w²)：面积守恒，峰矮了就变宽（初始斑宽 0.5 mm、峰 100 % → 34.9 %）',
  ],
};
