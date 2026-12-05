/**
 * 课件规格 · carbon-step（全球碳循环与气候反馈）
 * ---------------------------------------------------------------------------
 * 教材：人教版 选择性必修 3 第三章第四节「全球气候变化与国家安全」（印刷 p.81–89）
 *
 * 公式原文（铜匠 steps[].eq / eqCal）：
 *   光合吸收 ↔ 呼吸分解；碳库：大气 589、植被 550、土壤 1950、表层海洋 900、深海 37800 PgC
 *   E = fossil + land；dA + sink = cumE；dF = 5.35·ln(C/C₀)；dT = λ·dF
 *
 * 标定原文：
 *   参考工况（年排放 11.0 PgC/a、观察 50 a、大气留存 0.44）→ 大气增量 242 PgC、被吸收 308 PgC、浓度 392.2 ppm、强迫 1.841 W/m²、平衡升温 1.489 ℃、距 2 ℃ 余量 +0.511 ℃
 *   排放 11.0 → 14.4 PgC/a → 累积 720、大气增量 316.8、吸收 403.2、浓度 427.4 ppm、升温 1.862 ℃
 *   留存 0.44 → 0.20 → 累积仍 550、大气增量 110、吸收 440、浓度 329.9 ppm、升温 0.741 ℃；留存 → 0.70 → 升温 2.176 ℃
 *   累积 → 1100 → 浓度 506.3 ppm、强迫 3.207 W/m²、升温 2.595 ℃、余量 −0.595 ℃
 *   排放 1.6 PgC/a → 累积 80、大气增量 35.2、浓度 294.6 ppm、升温 0.251 ℃
 *   平衡气候敏感度 3.0 ℃ → 换算系数 0.809 ℃/(W/m²)；加倍 CO₂ 强迫 3.708 W/m²
 *   达标解：化石排放 5.4 PgC/a、观察 100 a → 累积 700、浓度 423.3 ppm、强迫 2.249、升温 1.820、余量 +0.180
 *
 * 建模说明：
 *   1. 年排放 E = fossil + land；累积排放 cumE = E·max(1, years)。
 *   2. 大气增量 dA = af·cumE，海洋与陆地吸收 sink = (1−af)·cumE。
 *   3. 浓度 C = C₀ + dA·0.471698（1 PgC = 0.471698 ppm），C₀ = 278 ppm。
 *   4. 辐射强迫 dF = 5.35·ln(C/C₀)（W/m²）；平衡升温 dT = λ·dF，λ = ECS/(K_F·ln2) = 0.809 ℃/(W/m²)。
 */
import type { CourseSpec } from '../../spec';

export const carbonStepSpec: CourseSpec = {
  id: 'carbon-step',
  title: '全球碳循环与气候反馈',
  constants: {
    C0: 278,
    PPM_PER_PGC: 0.4716981132075471,
    K_F: 5.35,
    ECS: 3,
    THR_2C: 2,
    C_PER_CO2: 3.6666666666666665,
    AF_REF: 0.44,
    AF_LO: 0.38,
    AF_HI: 0.5,
    LAMBDA: 0.8089878733956805,
    CO2_PER_PGC: 1,
  },
  observables: {
    h_E: { expr: '(fossil+land)' },
    h_s: { expr: 'clamp(af,0,1)' },
    cumE: {
      expr: '(h_E*max(1,years))',
      label: '累积排放',
      unit: 'PgC',
      desc: '观察期内的累计碳排放',
      formula: 'cumE = (fossil + land)·max(1, years)',
      precision: 1,
    },
    h_dA: { expr: '(h_s*cumE)' },
    h_sink: { expr: '((1-h_s)*cumE)' },
    C: {
      expr: '(C0+h_dA*PPM_PER_PGC)',
      label: '大气 CO₂ 浓度',
      unit: 'ppm',
      desc: '大气中二氧化碳的浓度',
      formula: 'C = 278 + dA·0.471698',
      precision: 1,
    },
    dF: {
      expr: '(K_F*ln(C/C0))',
      label: '辐射强迫',
      unit: 'W/m²',
      desc: 'CO₂ 浓度变化带来的辐射强迫',
      formula: 'dF = 5.35·ln(C/C₀)',
      precision: 3,
    },
    dT: {
      expr: '(LAMBDA*dF)',
      label: '平衡升温',
      unit: '℃',
      desc: '平衡气候敏感度换算出的全球平均升温',
      formula: 'dT = λ·dF，λ = 0.809 ℃/(W/m²)',
      precision: 3,
    },
    margin2: {
      expr: '(THR_2C-dT)',
      label: '距 2 ℃ 余量',
      unit: '℃',
      desc: '距离《巴黎协定》2 ℃ 目标的剩余升温空间',
      formula: 'margin2 = 2 − dT',
      precision: 3,
    },
    h_gtCO2: { expr: '(h_E*C_PER_CO2)' },
    h_over2: { expr: '((dT>THR_2C)*1)' },
    h_afBand: { expr: '(((af<AF_LO)*(af>AF_HI))*1)' },
  },
  events: [
    {
      key: 'over2',
      expr: '(dT>2)',
      threshold: 2,
      type: 'critical',
      message: '平衡升温超过 2 ℃：突破国际气候目标',
      gte: true,
    },
    {
      key: 'win',
      expr: '(margin2>0)',
      threshold: 0,
      type: 'custom',
      message: '升温仍在 2 ℃ 以内：保持当前减排路径',
      gte: true,
    },
  ],
  warnings: [
    '默认工况：化石排放 9.4 + 土地利用 1.6 = 11.0 PgC/a，观察 50 a，留存 0.44 → 累积 550 PgC、浓度 392.2 ppm、强迫 1.841 W/m²、升温 1.489 ℃、余量 +0.511 ℃。',
    '单位口径：累积排放用 PgC、浓度用 ppm、强迫用 W/m²、升温与余量用 ℃。',
    '大气留存比例 0.44 是 AR5 的观测值（±0.06，教材给出 0.38–0.50 的合理区间）。',
    '观察年数只有影响累积量，不改变单年的平衡升温速率；累积越大，升温越接近上限。',
  ],
};
