/**
 * 课件规格 · nitric-lab-step（浓、稀硝酸的性质与氮氧化物的转化）
 * ---------------------------------------------------------------------------
 * 教材：人教版 必修第二册 第五章第二节「氮及其化合物」（印刷 p.13 / p.15）
 *
 * 公式原文（铜匠 steps[].eq / eqCal）：
 *   Cu + 4HNO₃(浓) → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O
 *   3Cu + 8HNO₃(稀) → 3Cu(NO₃)₂ + 2NO↑ + 4H₂O
 *   Fe + 常温浓硝酸 → 钝化（表面生成致密氧化膜，反应停止）
 *   3NO₂ + H₂O → 2HNO₃ + NO（注射器振荡：NO₂ 被水吸收）
 *   4NO₂ + O₂ + 2H₂O → 4HNO₃（吸入空气把 NO₂ 氧化吸收）
 *   4HNO₃ → 4NO₂↑ + O₂↑ + 2H₂O（浓硝酸见光分解）
 *
 * 标定原文：
 *   铜丝插入浓硝酸：NO₂ 体积分数 0 → 100 %，溶液无色 → 绿
 *   换成稀硝酸：气泡由剧烈变缓慢，溶液绿 → 蓝，管内气体无色（φ 掉到 0 %）
 *   换铁片（常温浓硝酸）：气泡几乎立刻停、φ 回 0 %、溶液无变化
 *   吸入空气 0 / 10 / 20 / 30 mL → φ 0.0 / 15.1 / 23.5 / 28.8 %，注射器气体 20.0 / 27.9 / 35.8 / 43.7 mL
 *   振荡后 φ 23.5 → 0 %，气体 35.8 → 30.2 mL（内缩 5.6 mL）
 *   参考工况吸 20 mL 空气并振荡：红棕全褪、气体 30.2 mL、NO 剩 14.4 mL
 *   尾气未接风险 0.85；透明瓶见光风险 0.60；接好尾气 + 棕色瓶 0.10
 *
 * 建模说明：
 *   1. exp：0 = 浓硝酸、1 = 稀硝酸、2 = 转化（吸入空气把 NO₂ 转成 HNO₃ 与 NO）。
 *   2. metal：1 = 铜丝、0 = 铁片；cuIn = 金属丝是否插入；tail = 尾气是否接 NaOH；dark = 是否棕色瓶避光；shake = 是否振荡。
 *   3. 注射器按每 10 mL 空气一轮建模：每轮消耗 4.2 mL NO、生成 4.2 mL NO₂、排出 7.9 mL N₂；
 *      振荡时每轮把 4.2 mL NO₂ 转成 1.4 mL NO（3NO₂ + H₂O = 2HNO₃ + NO）。
 *      不振荡：NO = 20 − 4.2e、NO₂ = 4.2e、V = 20 + 7.9e；振荡：NO = 20 − 2.8e、NO₂ = 0、V = 20 + 5.1e（e = 轮数）。
 *   4. 铁片 + 常温浓硝酸 = 钝化：不反应、φ = 0 %。
 */
import type { CourseSpec } from '../../spec';

/** 吸入空气的轮数（每轮 10 mL） */
const ROUNDS = 'round(air/10)';

/** 注射器内 NO₂ 体积（mL） */
const NO2 = `(shake==1 ? 0 : 4.2*${ROUNDS})`;

/** 注射器内气体总体积（mL） */
const GAS = `(shake==1 ? 20+5.1*${ROUNDS} : 20+7.9*${ROUNDS})`;

/** 是否正在反应（浓/稀硝酸 + 金属丝已插入 + 未钝化） */
const REACTING = `((exp!=2)*(cuIn==1)*((exp==0)*(metal==0)*(cuIn==1)==0))`;

export const nitricLabStepSpec: CourseSpec = {
  id: 'nitric-lab-step',
  title: '浓、稀硝酸的性质与氮氧化物的转化',
  constants: {
    NO0: 20,
    NO2_PER_ROUND: 4.2,
    N2_PER_ROUND: 7.9,
    O2_FRACTION: 0.21,
  },
  observables: {
    phi: {
      expr: `(exp==2 ? (${NO2}/${GAS}*100) : ((exp==0)*(metal==1)*(cuIn==1) ? 100 : 0))`,
      label: 'NO₂ 体积分数 φ',
      unit: '%',
      desc: '注射器/试管内 NO₂ 的体积分数；转化工况按 NO₂ 占气体总体积计算',
      formula: 'φ（转化工况）= NO₂/V，NO₂ = 4.2e（振荡时为 0），V = 20 + 7.9e（振荡时 20 + 5.1e），e = round(air/10)',
      precision: 1,
    },
    bub: {
      expr: `((exp==0) ? (((metal==1)*(cuIn==1))==1 ? 1 : 0) : ((exp==1) ? ((cuIn==1) ? ((metal==1) ? 0.45 : 0.35) : 0) : 0))`,
      label: '反应快慢（反应强度）',
      desc: '1 = 剧烈冒泡（浓硝酸 + 铜丝）、0.45 = 缓慢（稀硝酸 + 铜丝）、0.35 = 很慢（稀硝酸 + 铁片）、0 = 几乎停止',
      precision: 2,
    },
    V: {
      expr: GAS,
      label: '注射器气体体积',
      unit: 'mL',
      desc: '注射器内气体总体积（NO + NO₂ + N₂）',
      formula: 'V = 20 + 7.9e（未振荡）/ 20 + 5.1e（振荡），e = round(air/10)',
      precision: 1,
    },
    col: {
      expr: `(((exp==0)*(metal==1)*(cuIn==1))==1 ? '绿色（Cu(NO₃)₂ 浓）' : (((exp==1)*(cuIn==1))==1 ? ((metal==1) ? '蓝色（Cu(NO₃)₂ 稀）' : '黄色（Fe(NO₃)₃）') : '无色'))`,
      label: '溶液颜色',
      desc: '浓硝酸铜丝 → 绿色；稀硝酸铜丝 → 蓝色；稀硝酸铁片 → 黄色；其余无色',
      precision: 1,
    },
  },
  events: [
    {
      key: 'targetHit',
      expr: '(exp==2)*(air>=20)*(tail==1)*(dark==1)*(shake==1)*(phi<0.05)',
      threshold: 1,
      type: 'threshold',
      message: '考核达标：吸 20 mL 空气并振荡，NO₂ 全部转化（φ < 0.05 %），尾气已接 NaOH、棕色瓶避光，保持 15 s',
    },
    {
      key: 'tailLeak',
      expr: 'tail==0',
      threshold: 1,
      type: 'critical',
      message: '尾气未接：NO₂ / NOx 逸出到空气中，风险 0.85 → 把导管接到 NaOH 吸收液',
    },
    {
      key: 'lightBreak',
      expr: 'dark==0',
      threshold: 1,
      type: 'critical',
      message: '透明瓶见光：浓硝酸见光分解（4HNO₃ = 4NO₂↑ + O₂↑ + 2H₂O），试剂变质，风险 0.60 → 换棕色瓶避光',
    },
    {
      key: 'passivate',
      expr: '(exp==0)*(metal==0)*(cuIn==1)',
      threshold: 1,
      type: 'phase_change',
      message: '铁片在常温浓硝酸中钝化：表面生成致密氧化膜，气泡几乎立刻停、φ 回 0 %',
    },
    {
      key: 'diluteNitric',
      expr: '(exp==1)*(cuIn==1)',
      threshold: 1,
      type: 'phase_change',
      message: '换成稀硝酸：生成无色 NO（到管口遇空气变红棕），铜丝缓慢冒泡、溶液由绿变蓝，φ 掉到 0 %',
    },
    {
      key: 'shakeConvert',
      expr: '(exp==2)*(shake==1)',
      threshold: 1,
      type: 'phase_change',
      message: '振荡注射器：3NO₂ + H₂O = 2HNO₃ + NO，红棕色全褪，气体 35.8 → 30.2 mL、NO 剩 14.4 mL',
    },
  ],
  warnings: [
    '默认工况：exp = 0（浓硝酸）、铜丝未插入 → φ = 0.0 %、溶液无色。',
    'exp 编码：0 = 浓硝酸、1 = 稀硝酸、2 = 转化（吸入空气把 NO₂ 转成 HNO₃ 与 NO）。',
    'metal 编码：1 = 铜丝、0 = 铁片；conv（转化）工况的达标解是吸 20 mL 空气 + 振荡 + 尾气接好 + 避光。',
    '单位口径：φ 是 NO₂ 的体积分数（%），不是 mL；注射器气体体积用 mL。',
    '反应快慢用「反应强度」数值表示（1 / 0.45 / 0.35 / 0），对应「剧烈 / 缓慢 / 很慢 / 几乎停止」。',
  ],
};
