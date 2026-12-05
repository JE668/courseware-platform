/**
 * 课件规格 · coal-gas-step（煤的综合利用：以煤的气化为主线） ---------------------------------------------------------------------------
 * 教材：人教版必修第二册 第八章「化学与可持续发展」第一节「自然资源的开发利用」       （煤的综合利用） 公式原文（铜匠 steps[].eq / eqCal）：   C(s) + H₂O(g) → CO(g) + H₂(g)　ΔH = +131.3 kJ·mol⁻¹
 *   C(s) + H₂O(g) → CO(g) + H₂(g)（吸热，蒸汽既是吸热剂又是氢源）   CO(g) + H₂O(g) ⇌ CO₂(g) + H₂(g)　ΔH = −41.2 kJ·mol⁻¹
 *   2H₂S + 3O₂ → 2SO₂ + 2H₂O（克劳斯热反应段 >850 ℃）；4H₂S + 2SO₂ → 3S₂ + 4H₂O（催化段）   3H₂(g) + N₂(g) ⇌ 2NH₃(g)；CO + 2H₂ → CH₃OH 标定原文：
 *   气化剂 = 水蒸气 + 氧气；产品气 = CO + H₂（合成气）   缺氧自热：部分碳被 O₂ 氧化成 CO₂ 供热   蒸汽煤比 0.40–0.70，与氧煤比配对   耐硫变换 Co-Mo：入口 232–260 ℃，床层 400–450 ℃
 *   低温甲醇洗 −40 ℃ · 3.0 MPa · 总硫 ≤ 1 ppm   甲醇 H₂/CO ≈ 2；合成氨 H₂/N₂ = 3 + 配氮   0.23–0.30 · 0.40–0.70 · 200–450 ℃ · 总硫 ≤ 1 ppm
 *   Kp = exp(−4.33 + 4577.8/T)：200 ℃ 时 210、320 ℃ 时 29.6、450 ℃ 时 7.4   变换炉出口 CO：200 ℃ 1.16 %、320 ℃ 5.79 %、450 ℃ 13.54 %
 *   本课设定：甲醇路线 φ = 0.55（旁路配气）；合成氨路线 φ = 1.00（全变换） 课件拟合说明（由简报各步期望现象反推，系数为课件设定）：
 *   干基气量（每 100 mol）：H₂ = 33.5 + 26.67·(st − 0.55)，CO = 46.0 − 26.67·(st − 0.55)     （st 0.55 → 0.70：H₂ 33.5 → 37.5、CO 46.0 → 42.0；有效气之和恒为 79.5 %）
 *   eff = 79.5 − 25·(ox − 0.26)（ox 0.26 → 0.30：79.5 % → 78.5 %）   xc = 94.7 + 120·(ox − 0.26) − 42·(st − 0.55)
 *     （ox → 0.30：94.7 % → 99.5 %；st → 0.70：94.7 % → 88.4 %）   炉温 T = 1400 + 2650·(ox − 0.26) − 566.67·(st − 0.55)（→ 1506 ℃ / 1315 ℃）
 *   变换：Kp(T) = exp(−4.33 + 4577.8/T_K)；炉出口 H₂/CO ≈ 1.223·Kp^0.6955     （320 ℃ → 12.9、400 ℃ → 6.81、450 ℃ → 4.92）；配气后 H₂/CO
 *     = (H₂ + ξ)/(CO − ξ)，ξ = φ·(r_R·CO − H₂)/(1 + r_R)，φ = 0.55（甲醇路线旁路）     → 320 ℃ 2.33、400 ℃ 2.01、450 ℃ 1.83；st = 0.70 时 2.61
 *   合成氨路线（nh3 = 1）：全变换 φ = 1.00、200 ℃ 出口 CO 1.16 %，小读数改为     文字「配氮后 H₂/N₂ = 3.00」   总硫：desulf = 1 → 0.1 ppm（≤ 1 ppm 达标）；desulf = 0 → 6000 ppm
 * 单位口径：schema 标注 xc='无量纲'、ppm='无量纲'，已按教材口径改为 %、ppm；
 */
import type { CourseSpec } from '../../spec';
/* 展开式（与下文 observables 使用的表达式一致，便于核对） */
const D = 'ST_SLOPE*(st-ST_REF)';
const RR = 'RR_A*pow(exp(KP_A + KP_B/(Tsh + KP_T0)), RR_B)';
const XI = `PHI*(${RR}*(CO_REF-(${D}))-(H2_REF+(${D})))/(1+${RR})`;
const RATIO = `((H2_REF+${D}+${XI})/((CO_REF-${D})-${XI}))`;
const HCR_EXPR = `(nh3==1 ? '配氮后 H₂/N₂ = 3.00' : ${RATIO})`;
const TF = 'T_FURN_REF + T_FURN_OX*(ox-OX_REF) + T_FURN_ST*(st-ST_REF)';
const BAND_OK = `(nh3==0 ? (eff>=79 ? (xc>=92 ? (ppm<=1 ? (${TF}>=1300 ? (${TF}<=1500 ? (hcr>=1.92 ? (hcr<=2.08 ? 1 : 0) : 0) : 0) : 0) : 0) : 0) : 0) : 0)`;
export const coalGasStepSpec: CourseSpec = {
  id: 'coal-gas-step',
  title: '煤的综合利用：以煤的气化为主线',
  constants: {
    H2_REF: 33.5, // %，干基 H₂（st = 0.55 时）
    CO_REF: 46.0, // %，干基 CO（st = 0.55 时）
    ST_REF: 0.55, // 蒸汽煤比参考值
    OX_REF: 0.26, // 氧煤比参考值
    EFF_REF: 79.5, // %，参考工况有效气含量
    ST_SLOPE: 26.67, // %/(蒸汽煤比)，st 每 +0.15：H₂ +4.0、CO −4.0
    EFF_SLOPE: -25.0, // %/(氧煤比)，ox 每 +0.04：有效气 −1.0
    PHI: 0.55, // 甲醇路线旁路配气比例 φ（本课设定）
    KP_A: -4.33, // Kp = exp(KP_A + KP_B/T_K)
    KP_B: 4577.8, // K，Kp = exp(−4.33 + 4577.8/T)
    KP_T0: 273.15, // ℃ → K
    RR_A: 1.223, // 变换炉出口 H₂/CO ≈ RR_A·Kp^RR_B
    RR_B: 0.6955, // 同上，指数（课件拟合）
    XC_REF: 94.7, // %，参考工况碳转化率
    XC_OX: 120.0, // %/(氧煤比)
    XC_ST: -42.0, // %/(蒸汽煤比)
    T_FURN_REF: 1400, // ℃，参考工况炉温
    T_FURN_OX: 2650, // ℃/(氧煤比)，ox 0.26 → 0.30：1400 → 1506
    T_FURN_ST: -566.67, // ℃/(蒸汽煤比)，st 0.55 → 0.70：1400 → 1315
    SULFUR_CLEAN: 0.1, // ppm，低温甲醇洗后总硫
    SULFUR_RAW: 6000, // ppm，未脱硫时总硫
  },
  observables: {
    eff: {
      expr: '(EFF_REF + EFF_SLOPE*(ox-OX_REF))', label: '有效气含量', unit: '%', desc: '主观测量：有效气含量', formula: 'C(s) + H₂O(g) → CO(g) + H₂(g)　ΔH = +131.3 kJ·mol⁻¹（氧气多则有效气被 CO₂ 稀释）', precision: 3,
    },
    hcr: {
      expr: HCR_EXPR, label: 'H₂/CO', unit: '无量纲', desc: '课件读数', formula:
        'CO(g) + H₂O(g) ⇌ CO₂(g) + H₂(g)　ΔH = −41.2 kJ·mol⁻¹；Kp = exp(−4.33 + 4577.8/T)；本课设定 甲醇路线 φ = 0.55、合成氨路线 φ = 1.00',
      precision: 3,
    },
    xc: {
      expr: '(min(100, max(0, XC_REF + XC_OX*(ox-OX_REF) + XC_ST*(st-ST_REF))))', label: '碳转化率', unit: '%', desc: '测量口径：入炉碳', formula: 'C(s) + H₂O(g) → CO(g) + H₂(g)（蒸汽多则炉温低、转化率下降；氧气多则炉温高、转化率高）',
      precision: 3,
    },
    ppm: {
      expr: '(desulf==1 ? SULFUR_CLEAN : SULFUR_RAW)', label: '总硫', unit: 'ppm', desc: '测量口径：≤ 1 ppm', formula: '低温甲醇洗 −40 ℃ · 3.0 MPa · 总硫 ≤ 1 ppm；2H₂S + 3O₂ → 2SO₂ + 2H₂O（克劳斯）', precision: 3,
    },
  },
  events: [
    { key: 'desulfOff', expr: '(desulf==0 ? 1 : 0)', threshold: 1, type: 'critical', message: '低温甲醇洗被切掉：总硫 6000 ppm 进合成塔，催化剂中毒、下游全线停车' },

    { key: 'sulfurOK', expr: 'ppm', threshold: 1, type: 'threshold', message: '总硫 ≤ 1 ppm 达标（净化合格）' },

    { key: 'sulfurHigh', expr: '(ppm>1 ? 1 : 0)', threshold: 1, type: 'critical', message: '总硫超标（> 1 ppm）：合成催化剂中毒风险' },

    { key: 'ratioOK', expr: '(nh3==0 ? (hcr>=1.92 ? (hcr<=2.08 ? 1 : 0) : 0) : 0)', threshold: 1, type: 'threshold', message: '配气后 H₂/CO 调到 2.00 ± 0.08（保持 15 s）' },

    { key: 'ratioLow', expr: '(nh3==0 ? (hcr<1.92 ? 1 : 0) : 0)', threshold: 1, type: 'custom', message: 'H₂/CO 偏低：变换炉温度偏高或蒸汽煤比偏低，调低变换温度 / 补蒸汽' },

    { key: 'effOK', expr: 'eff', threshold: 79, type: 'threshold', message: '有效气含量 ≥ 79.0 % 达标' },

    { key: 'effLow', expr: '(eff<79 ? 1 : 0)', threshold: 1, type: 'critical', message: '有效气含量低于 79.0 %：氧气推太高，碳被烧成 CO₂' },

    { key: 'xcOK', expr: 'xc', threshold: 92, type: 'threshold', message: '碳转化率 ≥ 92 % 达标' },

    { key: 'xcLow', expr: '(xc<92 ? 1 : 0)', threshold: 1, type: 'critical', message: '碳转化率低于 92 %：蒸汽太多、炉温太低，碳没反应完' },

    { key: 'overTemp', expr: `(${TF}>1550 ? 1 : 0)`, threshold: 1, type: 'critical', message: '炉温 ≥ 1550 ℃：3 秒倒计时 → 超温 → 复盘（降氧煤比）' },

    { key: 'lowTemp', expr: `(${TF}<1200 ? 1 : 0)`, threshold: 1, type: 'critical', message: '炉温 ≤ 1200 ℃：低温链，碳转化率跟不上' },

    { key: 'tempInBand', expr: `(${TF}>=1300 ? (${TF}<=1500 ? 1 : 0) : 0)`, threshold: 1, type: 'threshold', message: '炉温在 1300–1500 ℃ 操作带内' },

    { key: 'allOK', expr: BAND_OK, threshold: 1, type: 'threshold', message: '全部达标：H₂/CO 2.00 ± 0.08、有效气 ≥ 79.0 %、碳转化率 ≥ 92 %、总硫 ≤ 1 ppm、炉温 1300–1500 ℃（保持 15 s）' },

    { key: 'ammoniaRoute', expr: '(nh3==1 ? 1 : 0)', threshold: 1, type: 'custom', message: '合成氨路线：全变换 φ = 1.00、200 ℃ 出口 CO 1.16 %，空分配氮后 H₂/N₂ = 3.00' },

    { key: 'methanolRoute', expr: '(nh3==0 ? 1 : 0)', threshold: 1, type: 'custom', message: '甲醇路线：55 % 旁路配气（φ = 0.55），配气后 H₂/CO 目标 ≈ 2（CO + 2H₂ → CH₃OH）' },

  ],
  warnings: [
    '参考工况 ox=0.26 / st=0.55 / Tsh=320 ℃ / desulf=1 → 有效气 79.5 %、H₂/CO 2.33、碳转化率 94.7 %、总硫 0.1 ppm',
    '参考解 ox=0.26 / st=0.55 / Tsh=400 ℃ → H₂/CO 2.01、有效气 79.5 %、碳转化率 94.7 %',
    'ox 0.26 → 0.30：炉温 1400 → 1506 ℃、碳转化率 94.7 → 99.5 %、有效气 79.5 → 78.5 %',
    'st 0.55 → 0.70：炉温 1400 → 1315 ℃、H₂/CO 2.33 → 2.61、碳转化率 94.7 → 88.4 %',
    'Tsh 320 → 450 ℃：变换炉出口 CO 5.79 → 13.54 %、配气后 H₂/CO 2.33 → 1.83',
    'desulf=0（切掉低温甲醇洗）：总硫 0.1 → 6000 ppm；合成氨路线下 hcr 读数变为文字「配氮后 H₂/N₂ = 3.00」',
    '操作带：氧煤比 0.23–0.30、蒸汽煤比 0.40–0.70、变换 200–450 ℃；单位按教材口径（xc 为 %、ppm 为 ppm）',
    'params.schema.json 默认 desulf=0（未投用低温甲醇洗）→ 默认读数总硫 6000 ppm；参考工况需 desulf=1 → 0.1 ppm',
  ],
};