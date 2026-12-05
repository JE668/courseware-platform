/**
 * 课件规格 · blast-furnace-step（高炉炼铁）
 * 教材：人教版(2019) 普通高中教科书 化学 必修第二册 第8章 第1节 自然资源的开发利用（p.98）；选择性必修1 情境素材（课标 p.32）
 * 公式原文（steps[].eq）：
 *   Fe₂O₃ + 3CO → 2Fe + 3CO₂
 *   K = 350 + 0.20·(1200 − Tb) + 0.10·(L − 180) − 4·(h − 3)
 *   C(s) + CO₂(g) ⇌ 2CO(g)（吸热）；CaCO₃(s) → CaO(s) + CO₂(g)；SiO₂(s) + CaO(s) → CaSiO₃(l)
 *   风口回旋带 1500–1600 ℃；炉喉 200–700 ℃ → 炉身 700–1000 ℃ → 软熔带约 1100–1400 ℃
 * 标定原文（steps[].eqCal）：
 *   课件设定：风温系数 0.20 kg/(t·℃)；条件：约 1000 ℃ 以上的高温区；石灰石在 800–1000 ℃ 分解 · 碱度窗口 1.00–1.30
 *   教材两步口径 · 风口前 1500–1600 ℃、理论燃烧温度 2000–2300 ℃
 *   保持 15 s · 参考解 1250 / 180 / 4 → 336 kg/t、1.150、51.4 %、10938 t/d
 * 开关口径（面板开关位置即参数值，教学脚本 step6 的 act『把「石灰石」切到旁路』写入 flux=0）：
 *   stove=1 热风炉投用（风温 Tb 生效）/ stove=0 热风炉停用（进 20 ℃ 冷风，课件未给该工况公式，沿用课本 K–Tb 线性拟合外推）；
 *   flux=1 石灰石投加 / flux=0 石灰石旁路（无石灰石，脉石与焦炭灰分自带约 30 kg/t CaO）。
 * 参考工况（step1–5 叙述口径）＝ stove=1 且 flux=1：焦比 350 kg/t、铁水 10000 t/d、CO 利用率 50.0 %、碱度 1.150；
 *   step6 旁路 → 碱度 0.279、渣量 330→240、焦比 350→332 kg/t；step7 风温 1100 ℃ → 焦比 370、产量 9459、利用率 48.0 %；
 *   step8 夜班风温降两档 1150 ℃ → 焦比 366、产量 9563；考核参考解 1250/180/4 → 336 kg/t、1.150、51.4 %、10938 t/d。
 * 课件拟合说明：产量 ∝ 1/焦比（step7 课件设定）P = 3500000/K·(1 + 0.05·(h − 3))，富氧增产系数 0.05 由参考解 10938 t/d 反推；
 *   CO 利用率 eta = 50 + 0.02·(Tb − 1200) + 0.4·(h − 3)（由 1200 ℃→50.0 %、1100 ℃→48.0 %、1250/4→51.4 % 反推）。
 */
import type { CourseSpec } from '../../spec';

export const blastFurnaceStepSpec: CourseSpec = {
  id: 'blast-furnace-step',
  title: '高炉炼铁',
  constants: {
    COKE_REF: 350, // kg/t，eq 原文 K 式常数项
    TB_REF: 1200, // ℃，eq 原文 K 式风温基准
    WIND_COEF: 0.2, // kg/(t·℃)，eqCal「课件设定：风温系数 0.20 kg/(t·℃)」
    FLUX_COEF: 0.1, // eq 原文 K 式 0.10·(L − 180)
    O2_COAL_COEF: 4, // eq 原文 K 式 −4·(h − 3)
    NO_FLUX_SAVE: 18, // kg/t，旁路石灰石省焦（step6：焦比 350 → 332 kg/t）
    PROD_COEF: 3500000, // t·(kg/t)/d，step7「产量 ∝ 1/焦比」：K=350 → 10000 t/d
    O2_PROD_GAIN: 0.05, // 富氧增产系数，由参考解 10938 t/d 反推
    ETA_REF: 50, // %，参考工况 CO 利用率
    ETA_TB_COEF: 0.02, // %/℃，由 1200→1100 ℃（50.0→48.0 %）反推
    ETA_O2_COEF: 0.4, // %/%，由参考解 51.4 % 反推
    R_BASE: 0.279, // 无石灰石时脉石与焦炭灰分自带的碱度（step6）
    R_SLOPE: 0.0048389, // per (kg/t)：(1.150 − 0.279)/180，L=150→1.00、L=210→1.30
    COLD_BLAST_T: 20, // ℃，stove=0（热风炉停用）时的冷风等效温度
  },
  observables: {
    K: {
      expr: '350 + 0.2*(1200 - (stove==1 ? Tb : COLD_BLAST_T)) + (flux==1 ? 0.1*(L-180) : -18) - 4*(h-3)',
      label: '焦比', unit: 'kg/t', desc: '测量口径：达标 ≤ 360',
      formula: 'K = 350 + 0.20·(1200 − Tb) + 0.10·(L − 180) − 4·(h − 3)（石灰石旁路 −18 kg/t；热风炉停用按冷风 20 ℃ 计）',
      precision: 3,
    },
    P: {
      expr: '3500000/K*(1 + 0.05*(h-3))',
      label: '铁水产量', unit: 't/d', desc: '主观测量：铁水产量',
      formula: 'P = 3500000/K · (1 + 0.05·(h − 3))（step7 课件设定：产量 ∝ 1/焦比，富氧增产系数由 10938 t/d 反推）',
      precision: 3,
    },
    eta: {
      expr: '50 + 0.02*((stove==1 ? Tb : COLD_BLAST_T)-1200) + 0.4*(h-3)',
      label: 'CO 利用率', unit: '%', desc: '测量口径：炉顶煤气',
      formula: 'eta = 50 + 0.02·(Tb − 1200) + 0.4·(h − 3)（参考工况 50.0 %，达标 ≥ 47 %）',
      precision: 3,
    },
    R: {
      expr: '(flux==1 ? (0.279 + 0.0048389*L) : 0.279)',
      label: '炉渣碱度', unit: '无量纲', desc: '测量口径：1.00–1.30',
      formula: 'R = CaO/SiO₂：无石灰石 0.279；投加后 R = 0.279 + (1.150 − 0.279)·L/180',
      precision: 3,
    },
  },
  events: [
    { key: 'cokeOK', expr: 'K', threshold: 360, type: 'threshold', gte: false, message: '焦比 ≤ 360 kg/t 达标' },
    { key: 'outputOK', expr: 'P', threshold: 10000, type: 'threshold', message: '铁水产量 ≥ 10000 t/d 达标' },
    { key: 'etaOK', expr: 'eta', threshold: 47, type: 'threshold', message: 'CO 利用率 ≥ 47 % 达标' },
    { key: 'basictyInWindow', expr: '(R >= 1 ? (R <= 1.3 ? 1 : 0) : 0)', threshold: 1, type: 'threshold', message: '炉渣碱度落在 1.00–1.30 窗口内' },
    { key: 'cokeTooHigh', expr: '(K > 360 ? 1 : 0)', threshold: 1, type: 'critical', message: '焦比超过 360 kg/t：先提风温或减石灰石用量' },
    { key: 'basictyOut', expr: '(R < 1 ? 1 : (R > 1.3 ? 1 : 0))', threshold: 1, type: 'critical', message: '炉渣碱度离开 1.00–1.30 窗口：渣会变黏或 CaO 过剩' },
    { key: 'fluxBypassed', expr: '(flux==0 ? 1 : 0)', threshold: 1, type: 'critical', message: '石灰石旁路：碱度掉到 0.279、渣变黏脱不掉硫（焦比省 18 kg/t）' },
    { key: 'coldBlast', expr: '(stove==0 ? 1 : 0)', threshold: 1, type: 'critical', message: '热风炉停用：只剩 20 ℃ 冷风，焦比暴涨、产量与 CO 利用率大幅下降' },
  ],
  warnings: [
    '参考工况（step1–5 叙述口径）＝ stove=1 且 flux=1：热风 1200 ℃、石灰石 180 kg/t、富氧 3 % → 焦比 350 kg/t、铁水 10000 t/d、CO 利用率 50.0 %、碱度 1.150',
    '开关即面板位置：stove=1 热风炉投用 / 0 停用（按 20 ℃ 冷风外推）；flux=1 石灰石投加 / 0 旁路（教学脚本 step6 的 act 写入 flux=0）',
    'params.schema.json 的默认 stove=0、flux=0 是两个开关都关的占位值，因此默认求值给出降级工况（焦比 568 kg/t、产量 6162 t/d、利用率 26.4 %、碱度 0.279）；把两开关置 1 即回到课文参考工况',
    'step6 旁路：碱度 1.150 → 0.279、渣量 330 → 240 kg/t、焦比 350 → 332 kg/t（省焦但渣变黏脱不掉硫）；step7 风温 1100 ℃：焦比 370、产量 9459、利用率 48.0 %',
    '考核口径：K ≤ 360 kg/t、R 1.00–1.30、eta ≥ 47 %、P ≥ 10000 t/d、Tb ≤ 1250 ℃，保持 15 s；参考解 1250/180/4 → 336 kg/t、1.150、51.4 %、10938 t/d',
  ],
};
