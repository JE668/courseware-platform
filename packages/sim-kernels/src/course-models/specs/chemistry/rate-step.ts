/**
 * 课件规格 · rate-step（化学反应速率的影响因素）
 * ---------------------------------------------------------------------------
 * 教材：人教版 必修第二册 第六章 实验活动7「化学反应速率的影响因素」+ 选择性必修1 第二章第一节「化学反应速率」
 *
 * 公式原文（铜匠 steps[].eq / eqCal）：
 *   Na₂S₂O₃ + H₂SO₄ → Na₂SO₄ + SO₂↑ + H₂O + S↓（出现浑浊即计时结束）
 *   v ∝ c（浓度越大速率越快）
 *   催化剂 MnO₂ 参与 H₂O₂ 分解：2H₂O₂ → 2H₂O + O₂↑（气泡速率 ×8）
 *   阿伦尼乌斯关系：k = A·e^(−Eₐ/RT)，Eₐ = 83.9 kJ/mol
 *
 * 标定原文：
 *   c 0.050 → 0.025 mol/L → 浑浊时间 20.0 → 40.0 s（对照管恒 20.0 s）
 *   水浴 25 → 45 ℃ → 20.0 → 2.4 s；15 ℃ 时要 64.7 s
 *   催化剂 1× → 8×；收集 10 mL H₂：64.0 → 16.0 s，速率 1.60×10⁻⁴ → 6.39×10⁻⁴ mol/(L·s)
 *   关补水：浓度 0.025 → 0.033 mol/L，浑浊 40 → 30 s，比值 2:1 → 1.5:1
 *   活化分子：25 ℃ 约 4 %、45 ℃ 约 34 %、55 ℃ 接近满箱，相对倍数 1.00× → 22.1×
 *
 * 建模说明：
 *   1. 稀释管浓度 c = 0.1·V_thio/4 mL（补水时），不补水时 c = 0.1·V_thio/(2+V_thio)。
 *   2. 速率常数 k(T) = exp(−83 900/8.314·(1/(T+273.15) − 1/298.15))，k(25 ℃) = 1。
 *   3. 浑浊时间 t = 1/(k·c)，对照管（0.050 mol/L）tCtrl = 1/(k·0.05)。
 *   4. 收集 10 mL H₂ 用时 tH2 = 64/c_acid，速率 v = 0.01022/(64/c_acid) mol/(L·s)。
 */
import type { CourseSpec } from '../../spec';

/** 速率常数 k（T） */
const KT = 'exp(-83900/8.314*(1/(T_bath+273.15)-1/298.15))';

/** 稀释管中 Na₂S₂O₃ 浓度（mol/L） */
const C_THIO = '(dilute==1 ? 0.1*V_thio/4 : 0.1*V_thio/(2+V_thio))';

export const rateStepSpec: CourseSpec = {
  id: 'rate-step',
  title: '化学反应速率的影响因素',
  constants: {
    T0K: 298.15,
    EA: 83900,
    R: 8.314,
    C_CTRL: 0.05,
    T_H2_REF: 64,
    H2_MOL: 0.01022,
  },
  observables: {
    t: {
      expr: `1/(${KT}*${C_THIO})`,
      label: '实验管浑浊时间',
      unit: 's',
      desc: '出现浑浊（S 析出）所用时间；浓度越大、水温越高，时间越短',
      formula: 't = 1/(k(T)·c)，k(T) = exp(−83900/8.314·(1/(T+273.15) − 1/298.15))，c = 0.1·V_thio/4（补水）或 0.1·V_thio/(2+V_thio)',
      precision: 1,
    },
    tCtrl: {
      expr: `1/(${KT}*0.05)`,
      label: '对照管浑浊时间',
      unit: 's',
      desc: '对照管（0.050 mol/L）的浑浊时间，25 ℃ 恒为 20.0 s',
      formula: 'tCtrl = 1/(k(T)·0.05)',
      precision: 1,
    },
    tH2: {
      expr: '64/c_acid',
      label: '收集 10 mL H₂ 用时',
      unit: 's',
      desc: 'H₂O₂ 催化分解收集 10 mL H₂ 所需时间，与盐酸浓度成反比',
      formula: 'tH2 = 64/c_acid',
      precision: 1,
    },
    vcat: {
      expr: '(mno2==1 ? 8 : 1)',
      label: '催化剂气泡倍数',
      unit: '×',
      desc: '加 MnO₂ 后催化管的气泡速率倍数（空白管为 1×）',
      formula: 'vcat = 8（加 MnO₂）/ 1（空白）',
      precision: 1,
    },
  },
  events: [
    {
      key: 'targetHit',
      expr: 'abs(t-40)<=1',
      threshold: 1,
      type: 'threshold',
      message: '考核达标：实验管浑浊时间接近 40.0 s（|t − 40| ≤ 1 s），保持 15 s',
    },
    {
      key: 'heatAbn',
      expr: 'T_bath>=45',
      threshold: 1,
      type: 'critical',
      message: '水温被抬到 45 ℃：浑浊时间骤降（原管 20.0 → 2.4 s），速率对温度极敏感',
    },
    {
      key: 'noDilute',
      expr: 'dilute==0',
      threshold: 1,
      type: 'phase_change',
      message: '没补水：稀释管浓度由 0.025 升到 0.033 mol/L，浑浊时间 40 → 30 s（比值 2:1 → 1.5:1）',
    },
    {
      key: 'catalyst',
      expr: 'mno2==1',
      threshold: 1,
      type: 'phase_change',
      message: '加入 MnO₂：催化使收集 10 mL H₂ 的时间缩短为 1/8（64 s → 16 s），速率 1.60×10⁻⁴ → 6.39×10⁻⁴ mol/(L·s)',
    },
  ],
  warnings: [
    '默认工况：V_thio = 1 mL（稀释管，c = 0.025 mol/L）、T_bath = 25 ℃、c_acid = 1 mol/L、未加催化剂 → 浑浊时间 40.0 s、对照管 20.0 s、tH2 = 64 s、vcat = 1×。',
    'V_thio = 2 mL 为「原管」（c = 0.050 mol/L），教材标定 20.0 s / 2.4 s（45 ℃）/ 64.7 s（15 ℃）都对应原管口径。',
    '活化分子比例（25 ℃ 约 4 %、45 ℃ 约 34 %、55 ℃ 接近满箱）属于课件的分子动画口径，不在本课件的 4 个观测量内。',
    '单位口径：三个时间量都是 s；催化剂气泡用倍数（×），不是 mL/s。',
  ],
};
