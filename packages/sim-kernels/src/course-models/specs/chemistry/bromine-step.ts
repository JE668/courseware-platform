/**
 * 课件规格 · bromine-step（海水提溴：空气吹出法）
 * 教材：必修第二册 · 第八章第一节 · 海水资源的开发利用
 * 公式原文（eq）：
 *   2Br⁻ + Cl₂ = Br₂ + 2Cl⁻
 *   Br₂ + SO₂ + 2H₂O = 2HBr + H₂SO₄
 *   Br₂ + 2OH⁻ = Br⁻ + BrO⁻ + H₂O
 *   2HBr + Cl₂ = Br₂ + 2HCl → 蒸馏 58.8 ℃；Br₂(溶液) → Br₂(g)（空气吹脱）
 * 标定原文（eqCal）：
 *   四个价态台阶：氧化—吹出—吸收—再氧化 + 蒸馏
 *   酸性海水 · Cl₂ 过量 10 %；80 ℃ · 气水比 300:1 · 逆流；SO₂ 水溶液吸收；二次氯化 + 蒸馏
 *   达标线 78 % · 纯度 93 %（考核：pH 3.5、通氯比 1.05、吹出 85 ℃、气水比 350）
 * 标定说明（由简报各步期望现象反推，系数为课件设定）：
 *   η氧化 = 11.88 + 79.2·nr（nr=0.6 → 59.4 %，nr=1.1 → 99.0 %）
 *   η吹出 = 88.5 · f_T · f_q · f_pH，f_T = 1 + 0.011525·(Tair − 80)（Tair=40 → 47.7 %），
 *     f_q = 1 + 0.0012·(qair − 300)，f_pH = 0.4497 + 0.15729·(7 − pH)（pH=7 → 39.8 %）
 *   η吸收 = 0.98、η蒸馏 = 0.98：回收率 = η氧化 × η吹出 × η吸收 × η蒸馏 → 参考工况 84.2 %
 *   富集倍数 E = 255 · (η氧化/99) · (η吹出/88.5)（nr=0.6 → 153 倍，pH=7 → 115 倍）
 *   液溴纯度：nr ≤ 1.1 为 95.0 %，每多通 1 倍当量氯下降 28.125（nr=1.9 → 72.5 %）
 */
import type { CourseSpec } from '../../spec';

export const bromineStepSpec: CourseSpec = {
  id: 'bromine-step',
  title: '海水提溴：空气吹出法',
  constants: {
    OX_A: 11.88, // %，η氧化 截距（nr=0.6 → 59.4 %，nr=1.1 → 99.0 %）
    OX_B: 79.2, // %/单位通氯比
    BLOW_REF: 88.5, // %，参考工况吹出率（80 ℃、气水比 300:1、pH 3.5）
    FT_COEF: 0.011525, // 每 ℃，f_T = 1 + FT_COEF·(Tair − 80)
    FQ_COEF: 0.0012, // 每单位气水比，f_q = 1 + FQ_COEF·(qair − 300)
    FPH_BASE: 0.4497, // pH=7 时的不歧化比例（39.8/88.5）
    FPH_COEF: 0.15729, // 每 pH 单位
    ABS_EFF: 0.98, // SO₂ 吸收塔吸收效率
    STILL_EFF: 0.98, // 二次氯化 + 蒸馏收率
    E_REF: 255, // 倍，参考工况富集倍数
    OX_REF: 99, // %，参考工况氧化率
    PURITY_REF: 95, // %，液溴纯度（无过量氯）
    PURITY_DROP: 28.125, // %/单位通氯比（nr=1.9 → 72.5 %）
    LIQ_RATE: 54.7, // kg/h，参考工况液溴产量（step6）
  },
  observables: {
    blow: {
      expr:
        'min(100, 88.5 * (1 + 0.011525*(Tair-80)) * (1 + 0.0012*(qair-300)) * (0.4497 + 0.15729*(7-pH)))',
      label: '吹出率',
      unit: '%',
      desc: '测量口径：%',
      formula: 'Br₂(溶液) → Br₂(g)（空气吹脱）；标定 80 ℃ · 气水比 300:1 · 逆流',
      precision: 3,
    },
    rec: {
      expr:
        '(min(100, 11.88 + 79.2*nr) * blow/100) * (absorb==1 ? 0.98 : 0) * (still==1 ? 0.98 : 0)',
      label: '溴回收率',
      unit: '%',
      desc: '主观测量：溴回收率',
      formula: '回收率 = η氧化 × η吹出 × η吸收 × η蒸馏（参考工况 84.2 %，达标线 78 %）',
      precision: 3,
    },
    E: {
      expr:
        '(absorb==1 ? 255 * (min(100, 11.88 + 79.2*nr)/99) * (blow/88.5) : 0)',
      label: '富集倍数',
      unit: '无量纲',
      desc: '测量口径：倍',
      formula: '吸收液只占海水量的 1/300，溴浓度放大 255 倍（吹出 + 吸收才是「富集」）',
      precision: 3,
    },
    P: {
      expr: '(absorb==1 ? (still==1 ? min(95, 95 - 28.125*(nr-1.1)) : 0) : 0)',
      label: '液溴纯度',
      unit: '%',
      desc: '测量口径：% 示意',
      formula: '2HBr + Cl₂ = Br₂ + 2HCl → 蒸馏 58.8 ℃；标定 二次氯化 + 蒸馏（达标线 93 %）',
      precision: 3,
    },
  },
  events: [
    {
      key: 'recOK',
      expr: 'rec',
      threshold: 78,
      type: 'threshold',
      message: '溴回收率 ≥ 78 % 达标',
    },
    {
      key: 'purityOK',
      expr: 'P',
      threshold: 93,
      type: 'threshold',
      message: '液溴纯度 ≥ 93 % 达标',
    },
    {
      key: 'blowTooLow',
      expr: '(blow < 60 ? 1 : 0)',
      threshold: 1,
      type: 'critical',
      message: '吹出率过低：检查吹出温度、气水比与酸化 pH',
    },
    {
      key: 'chlorineTooMuch',
      expr: '(nr > 1.5 ? 1 : 0)',
      threshold: 1,
      type: 'critical',
      message: '氯气通入过量：液溴会夹带氯，纯度下降',
    },
  ],
  warnings: [
    'absorb=0：吹出的溴无人吸收，回收率与富集倍数归零。',
    'still=0：没有二次氯化与蒸馏，液溴产量为 0（参考工况 54.7 kg/h）。',
    'pH 接近 7（等于不加硫酸）时 Br₂ 与 Cl₂ 歧化，吹出率由 88.5 % 掉到 39.8 %。',
  ],
};
