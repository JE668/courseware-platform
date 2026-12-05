/**
 * 课件规格 · chlor-alkali-step（氯碱工业） --------------------------------------------------------------------------- 教材：人教版 选择性必修1 第四章第二节「电解池」（电解饱和食盐水，p.104）
 * 公式原文（铜匠 steps[].eq / eqCal）：   2NaCl(aq) + 2H₂O(l) --通电--> 2NaOH(aq) + H₂↑ + Cl₂↑   阳极 2Cl⁻ − 2e⁻ → Cl₂↑ · 阴极 2H₂O + 2e⁻ → H₂↑ + 2OH⁻
 *   Ca²⁺ + CO₃²⁻ → CaCO₃↓ · Mg²⁺ + 2OH⁻ → Mg(OH)₂↓   —SO₃⁻ / —COO⁻ 固定负电荷栅栏   U = 2.19 + 0.27576·i   U = 2.19 + 0.27576·i·[1 + 0.095·(90 − t)]
 *   W = 1000·U / (1.492·η)（η 取小数 0.95）   Cl₂ + 2NaOH → NaCl + NaClO + H₂O；3Cl₂ + 6NaOH → 5NaCl + NaClO₃ + 3H₂O 标定原文：
 *   32 % NaOH、90 ℃、η 0.95（由手册公式计算·课件拟合参数）   温度系数 0.095 /℃（手册 5.5.1）；85 / 90 / 95 ℃ 三点同一公式   一次精制后 Ca²⁺+Mg²⁺ ≤ 5 mg/L；二次螯合树脂 ≤ 20 μg/L
 *   阴极得电子的是水，不是 Na⁺；阳离子交换膜：只放 Na⁺ 带水通过   P ≥ 28 t/d · W ≤ 2300 kW·h/t · 保持 15 s；折 100% NaOH；槽温锁 90 ℃
 * 开关口径（面板开关位置即参数值；教学脚本 step2 的 act『把「盐水精制』切断』写入 purify=0、step7 的 act『把「离子交换膜』切成已拆膜』写入 mem=0）：
 *   purify=1 精制开启 / 0 切断；mem=1 有膜 / 0 拆膜；step1 叙述的参考工况＝ i=3.3 kA/m²、t=90 ℃、purify=1、mem=1。
 * 课件拟合说明（由简报各步期望现象反推，系数为课件设定）：
 *   P = 30.31·(i/3.3) t/d（3.3→30.31；6.0→55.11；3.0→27.55；1.0→9.18；2.6→23.88）   η 衰减：切断盐水精制后电流效率自 95 % 起每 6 s 掉 1 个百分点、最低 80 %（用引擎 time 表达；
 *     本表为无状态表达式，开关重新打开回到 95 %，「损伤不可逆」由课件三维场景记录）   拆膜（mem=0）后本课不计算四个读数（课件显示「—」），模型内以 0 占位   操作带 3.1–3.8 kA/m²（3.0 只有 27.55 t/d、3.9 已 2303.8 kW·h/t）
 * 单位口径：schema 标注的 P='m/s'、W='无量纲'、eta='kA/m²' 与教材口径不一致，
 */
import type { CourseSpec } from '../../spec';
export const chlorAlkaliStepSpec: CourseSpec = {
  id: 'chlor-alkali-step',
  title: '氯碱工业',
  constants: {
    U0: 2.19, // V，槽电压拟合截距（eq：U = 2.19 + 0.27576·i）
    U_K: 0.27576, // V/(kA/m²)，槽电压拟合斜率（eq 同上）
    T_COEF: 0.095, // /℃，温度系数（eqCal：手册 5.5.1）
    T_REF: 90, // ℃，槽温标准（eqCal：90 ℃、32 % NaOH）
    FARADAY: 1.492, // kW·h/(t·V)，W = 1000·U/(1.492·η) 的拟合常数
    ETA_REF: 95, // %，电流效率标定值（eqCal：η 0.95）
    ETA_MIN: 80, // %，电流效率下限（课件设定：每 6 s 掉 1 个百分点，最低 80 %）
    ETA_STEP_S: 6, // s，效率每掉 1 个百分点所需时间（课件设定）
    P_REF: 30.31, // t/d，参考工况产碱速率（3.3 kA/m²、90 ℃）
    I_REF: 3.3, // kA/m²，参考工况电流密度
    I_LO: 3.1, // kA/m²，考核操作带下限（3.0 只有 27.55 t/d）
    I_HI: 3.8, // kA/m²，考核操作带上限（3.9 已 2303.8 kW·h/t）
    P_TARGET: 28, // t/d，产碱达标线（eq：P ≥ 28 t/d）
    W_TARGET: 2300, // kW·h/t，吨碱电耗达标线（eq：W ≤ 2300 kW·h/t）
  },
  observables: {
    U: {
      expr: '(mem==1 ? (U0 + U_K*i*(1 + T_COEF*(T_REF - t))) : 0)', label: '槽电压', unit: 'V', desc: '测量口径：线性拟合', formula: 'U = 2.19 + 0.27576·i·[1 + 0.095·(90 − t)]（手册 5.5.1 温度系数 0.095 /℃）', precision: 3,
    },
    eta: {
      expr: '(mem==1 ? (purify==1 ? ETA_REF : max(ETA_MIN, ETA_REF - floor(time/ETA_STEP_S))) : 0)', label: '电流效率', unit: '%', desc: '课件读数',
      formula: 'η 0.95（32 % NaOH、90 ℃、折百口径）；切断盐水精制后每 6 s 掉 1 个百分点、最低 80 %', precision: 3,
    },
    W: {
      expr: '(mem==1 ? (1000*(U0 + U_K*i*(1 + T_COEF*(T_REF - t)))/(FARADAY*(eta/100))) : 0)', label: '吨碱直流电耗', unit: 'kW·h/t', desc: '测量口径：折百', formula: 'W = 1000·U / (1.492·η)（η 取小数 0.95；折 100% NaOH）',
      precision: 3,
    },
    P: {
      expr: '(mem==1 ? (P_REF*i/I_REF) : 0)', label: '产碱速率', unit: 't/d', desc: '主观测量：产碱速率', formula:
        '2NaCl(aq) + 2H₂O(l) --通电--> 2NaOH(aq) + H₂↑ + Cl₂↑；产量与电流密度成正比（P = 30.31·i/3.3 t/d，课件拟合）',
      precision: 3,
    },
  },
  events: [
    {
      key: 'noMembrane', expr: '(mem==0 ? 1 : 0)', threshold: 1, type: 'critical', message: '离子交换膜被拆掉：Cl₂ 与 OH⁻ 互窜，本课不计算读数（显示「—」）',
    },
    {
      key: 'purityOff', expr: '(mem==1 ? (purify==0 ? 1 : 0) : 0)', threshold: 1, type: 'custom', message: '盐水精制被切断：Ca²⁺/Mg²⁺ 结垢，电流效率逐秒下滑、吨碱电耗上升',
    },
    {
      key: 'etaLow', expr: '(mem==1 ? eta : 100)', threshold: 90, type: 'threshold', gte: false, message: '电流效率跌破 90 %：精制系统失效，膜层沉积不可逆',
    },
    {
      key: 'outputOK', expr: 'P', threshold: 28, type: 'threshold', message: '产碱速率 ≥ 28 t/d 达标',
    },
    {
      key: 'powerOK', expr: '(mem==1 ? W : 9999)', threshold: 2300, type: 'threshold', gte: false, message: '吨碱直流电耗 ≤ 2300 kW·h/t 达标',
    },
    {
      key: 'bothOK', expr: '(mem==1 ? (P>=28 ? (W<=2300 ? 1 : 0) : 0) : 0)', threshold: 1, type: 'custom', message: '值班考核达标：产碱 ≥ 28 t/d 且吨碱电耗 ≤ 2300 kW·h/t（保持 15 s）',
    },
    {
      key: 'outputLow', expr: '(mem==1 ? (P<28 ? 1 : 0) : 0)', threshold: 1, type: 'critical', message: '产碱速率低于 28 t/d：把电流密度拉回 3.1–3.8 kA/m²',
    },
    {
      key: 'powerHigh', expr: '(mem==1 ? (W>2300 ? 1 : 0) : 0)', threshold: 1, type: 'critical', message: '吨碱直流电耗超过 2300 kW·h/t：降电流密度或把槽温提到 90 ℃',
    },
    {
      key: 'outOfWindow', expr: '(mem==1 ? (i<I_LO ? 1 : (i>I_HI ? 1 : 0)) : 0)', threshold: 1, type: 'custom', message: '电流密度离开 3.1–3.8 kA/m² 操作带：产量或电耗必有一个越界',
    },
  ],
  warnings: [
    '参考工况：i=3.3 kA/m²、t=90 ℃、purify=1、mem=1 → 产碱 30.31 t/d、吨碱电耗 2187 kW·h/t、槽电压 3.100 V、电流效率 95 %',
    '开关即面板位置：purify=1 精制开启 / 0 切断（step2 act 写入 0），mem=1 有膜 / 0 拆膜（step7 act 写入 0）；拆膜后四个读数置 0（课件显示「—」），产碱与电耗事件不再触发',
    'params.schema.json 的默认 purify=0、mem=0 是两个开关都关的占位值，默认求值即「切断精制 + 拆膜」的无读数状态；把两开关置 1 即回到 step1 叙述的参考工况（30.31 t/d、2187 kW·h/t、3.100 V、95 %）',
    '单位按教材口径：P 为 t/d、W 为 kW·h/t、eta 为 %（schema 标注 m/s、无量纲、kA/m²）',
    '精制切断后 η 随 time 每 6 s 掉 1 个百分点、最低 80 %，吨碱电耗同步升高；本表无状态，重新打开开关即回到 95 %',
  ],
};
