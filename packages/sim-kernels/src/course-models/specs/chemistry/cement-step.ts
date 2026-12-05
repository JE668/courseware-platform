/**
 * 课件规格 · cement-step（工业制水泥） --------------------------------------------------------------------------- 教材：必修第二册 第五章第三节「无机非金属材料」（印刷页 21）· 工艺层数字为课件设定
 * 公式原文（铜匠 steps[].eq）：   CaCO₃(s) ═高温═ CaO(s) + CO₂↑   CaCO₃(s) → CaO(s) + CO₂↑（分解炉 850–900 ℃ 预分解）
 *   2CaO + SiO₂ → 2CaO·SiO₂ ；3CaO + SiO₂ → 3CaO·SiO₂（烧成带 1350–1450 ℃，液相约 1280 ℃ 以上出现）   CaSO₄·2H₂O + C₃A → 钙矾石（延缓凝结）
 *   物料：窑尾 → 窑头 ；热气流：窑头 → 窑尾（逆流）；急冷：熟料 1300 ℃ → 100 ℃ 以下（篦冷机） 标定原文（steps[].eqCal）：   煅烧在水泥回转窑中进行（教材原句）· 工艺数字为课件设定
 *   课件设定：细度不合格按 f-CaO +0.60 %、热耗 +180 kJ/kg 计   分解炉出口 850–900 ℃ · 入窑分解率约 90 %（课件设定）   烧成带 1350–1450 ℃ · 液相约 1280 ℃ 以上出现；回收二次风约 1000 ℃ 回窑（课件设定）
 *   石膏掺量 3.0–5.0 % · 初凝 ≥ 45 min（GB 175-2023）· SO₃ ≤ 3.5 %（GB 175-2007 口径）   保持 15 s · 参考解 1420 / 880 / 4.0 → 0.75 % · 148 min · 3100 kJ/kg
 * 标定说明（由简报各步期望现象反推，系数为课件设定）：   f-CaO = 0.75 + 0.02·(1420 − Tb) + 0.0158·(880 − Td) + 细度不合格 +0.60
 *     （1350 ℃ → 2.15 %；分解炉 780 ℃ → 2.33 %；1360 ℃ → 1.95 %；粗料直入 → 1.35 %）   分解率 = 45 + 0.45·(Td − 780)（880 ℃ → 90.0 %，780 ℃ → 45.0 %）
 *   热耗 = 3100 + 细度不合格 +180 + 篦冷机停运 +260 + 0.72·(880 − Td)     （3100 → 3280 → 3360；780 ℃ → 3172；本课模型里热耗不随烧成带温度变）
 *   初凝 = 36 + 32·(G − 0.5) min（4.0 % → 148 min；0.5 % → 36 min；8 % → 276 min）
 */
import type { CourseSpec } from '../../spec';
export const cementStepSpec: CourseSpec = {
  id: 'cement-step',
  title: '工业制水泥',
  constants: {
    F_CA_REF: 0.75, // %，参考工况熟料 f-CaO（1420 ℃ / 880 ℃）
    F_CA_TB: 0.02, // %/℃，由 1420 ℃→0.75 %、1350 ℃→2.15 % 反推
    F_CA_TD: 0.0158, // %/℃，由 880 ℃→0.75 %、780 ℃→2.33 % 反推
    F_CA_FINE: 0.6, // %，eqCal「细度不合格按 f-CaO +0.60 %」
    D_REF: 90, // %，分解炉 880 ℃ 入窑分解率
    D_TD_REF: 880, // ℃，分解炉出口参考温度
    D_SLOPE: 0.45, // %/℃，由 880 ℃→90.0 %、780 ℃→45.0 % 反推
    H_REF: 3100, // kJ/kg，参考工况熟料热耗
    H_FINE: 180, // kJ/kg，eqCal「细度不合格 … 热耗 +180 kJ/kg」
    H_COOL: 260, // kJ/kg，由「关掉篦冷机 3100 → 3360」反推（二次风回收损失）
    H_TD: 0.72, // kJ/kg/℃，由 880 ℃→3100、780 ℃→3172 反推
    T_SET: 36, // min，石膏 0.5 % 时的初凝时间
    T_G0: 0.5, // %，标定点石膏掺量
    T_SLOPE: 32, // min/%，由 0.5 %→36 min、4 %→148 min、8 %→276 min 反推
    SO3_COEF: 0.465, // %/%，由石膏 8 % 时 SO₃ 3.72 % 反推
    TB_MIN: 1350, // ℃，烧成带温度下限
    TB_MAX: 1450, // ℃，烧成带温度上限
    F_CA_LIMIT: 1.5, // %，f-CaO 达标线
    H_LIMIT: 3400, // kJ/kg，热耗达标线
    D_LIMIT: 85, // %，分解率达标线
    T_LIMIT: 45, // min，初凝下限（GB 175-2023）
    SO3_LIMIT: 3.5, // %，SO₃ 上限（GB 175-2007 口径）
  },
  observables: {
    f: {
      expr:
        '0.75 + 0.02*(1420 - Tb) + 0.0158*(880 - Td) + (fine==1 ? 0 : 0.6)',
      label: '熟料 f-CaO（游离氧化钙）', unit: '%', desc: '主观测量：熟料 f-CaO（游离氧化钙）', formula: 'f-CaO：CaO 未能结合进 C₃S 而游离（达标 ≤ 1.5 %）', precision: 3,
    },
    d: {
      expr: 'min(100, 45 + 0.45*(Td - 780))', label: '生料分解率', unit: '%', desc: '测量口径：达标 ≥ 85 %', formula: '分解率 = 分解炉放出的 CO₂ 占可分解量的比例（达标 ≥ 85 %）', precision: 3,
    },
    H: {
      expr: '3100 + (fine==1 ? 0 : 180) + (cool==1 ? 0 : 260) + 0.72*(880 - Td)', label: '熟料热耗', unit: 'kJ/kg', desc: '测量口径：≤ 3400', formula: '热耗 = 烧成 1 kg 熟料消耗的热量（达标 ≤ 3400 kJ/kg）', precision: 3,
    },
    t: {
      expr: '36 + 32*(G - 0.5)', label: '初凝时间', unit: 'min', desc: '测量口径：≥ 45 min（教材/GB 口径以 min 计；schema 标注为 s）', formula: 'CaSO₄·2H₂O + C₃A → 钙矾石（延缓凝结）；达标 ≥ 45 min', precision: 3,
    },
  },
  events: [
    {
      key: 'fOK', expr: 'f', threshold: 1.5, type: 'threshold', gte: false, message: '熟料 f-CaO ≤ 1.5 % 达标',
    },
    {
      key: 'dOK', expr: 'd', threshold: 85, type: 'threshold', message: '入窑分解率 ≥ 85 % 达标',
    },
    {
      key: 'hOK', expr: 'H', threshold: 3400, type: 'threshold', gte: false, message: '熟料热耗 ≤ 3400 kJ/kg 达标',
    },
    {
      key: 'tOK', expr: 't', threshold: 45, type: 'threshold', message: '初凝时间 ≥ 45 min 达标',
    },
    {
      key: 'fHigh', expr: '(f > 1.5 ? 1 : 0)', threshold: 1, type: 'critical', message: 'f-CaO 超过 1.5 %：先查窑温、分解炉温度与生料细度',
    },
    {
      key: 'heatHigh', expr: '(H > 3400 ? 1 : 0)', threshold: 1, type: 'critical', message: '热耗超过 3400 kJ/kg：开篦冷机回收二次风、检查生料细度',
    },
    {
      key: 'flashSet', expr: '(t < 45 ? 1 : 0)', threshold: 1, type: 'critical', message: '初凝时间不足 45 min：石膏掺量偏少，会闪凝',
    },
    {
      key: 'so3High', expr: '(0.465*G > 3.5 ? 1 : 0)', threshold: 1, type: 'critical', message: 'SO₃ 超过 3.5 %：石膏掺量过多',
    },
    {
      key: 'kilnTempOut', expr: '(Tb < 1350 ? 1 : (Tb > 1450 ? 1 : 0))', threshold: 1, type: 'critical', message: '烧成带温度离开 1350–1450 ℃ 窗口：低了结不住 C₃S，高了结圈',
    },
  ],
  warnings: [
    '生料磨细与均化失效（fine=0）时：f-CaO +0.60 %、热耗 +180 kJ/kg（eqCal 原文）。',
    '篦冷机停运（cool=0）时二次风回收丢失：热耗 +260 kJ/kg（由 3100 → 3360 反推）。',
    '本课模型里热耗不随烧成带温度变化（step5 的课件简化）。',
    '初凝时间按教材/GB 口径以 min 计（observables.schema 的单位 s 为标注偏差）。',
  ],
};
