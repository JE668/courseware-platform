/**
 * 课件规格 · enzyme-step（影响酶活性的条件：温度、pH 与预处理） ---------------------------------------------------------------------------
 * 教材：人教版 必修1 第五章第一节「降低化学反应活化能的酶」· 探究·实践「影响酶活性的条件」（p.76、p.84） 公式原文（铜匠模型）：
 *   活性 = 100 × 钟形(T; 25, 49, 0.06) / 钟形(37; 25, 49, 0.06) × 钟形(pH; 5, 8.6, 1) / 钟形(6.8; 5, 8.6, 1) × 存活系数
 *   钟形(x; lo, hi, n) = 1 / (1 + 10^(n(lo−x)) + 10^(n(x−hi)))
 * 标定原文：
 *   37 ℃ · pH 6.8 · 未处理 → 活性 100.0 %、碘液不显蓝（淡黄）、气泡 1.00×、状态正常
 *   0 ℃ → 4.2 %（深蓝）；70 ℃ → 7.2 %；60 ℃ → 24.8 %；35–40 ℃ 区间均 ≥ 95 %
 *   pH 2 → 0.1 %、气泡 0.00×；pH 12 → 0.0 %
 *   预处理：0 ℃ 处理回 37 ℃ 仍 100.0 %（结构稳定）；90 ℃ / 过酸 / 过碱处理 → 永久失活（活性 0.0 %、深蓝、状态失活）
 * 建模说明：
 *   本课件的「预处理 pre」在铜匠里是枚举（none/cold/hot/acid/base），本平台参数表按迁移结果保留为 0/1 开关：
 *   pre = 0 → 未处理（存活系数 1）；pre = 1 → 已做 90 ℃ 预处理（存活系数 0，永久失活）。
 *   碘液显色：活性 ≥ 60 % 淡黄（不显蓝）、≥ 30 % 浅蓝、否则深蓝；状态：存活系数 0 → 失活，否则 ≥ 95 % 正常、其余偏低。
 */
import type { CourseSpec } from '../../spec';

export const enzymeStepSpec: CourseSpec = {
  id: 'enzyme-step',
  title: '影响酶活性的条件：温度、pH 与预处理',
  constants: {
    T_LOW: 25,      // 温度钟形曲线低端点（℃）
    T_HIGH: 49,     // 温度钟形曲线高端点（℃）
    T_N: 0.06,      // 温度钟形曲线陡度 n
    T_OPT: 37,      // 最适温度（℃，课件设定）
    PH_LOW: 5,      // pH 钟形曲线低端点
    PH_HIGH: 8.6,   // pH 钟形曲线高端点
    PH_N: 1,        // pH 钟形曲线陡度 n
    PH_OPT: 6.8,    // 最适 pH（课件设定）
    IOD_CLEAR: 60,  // 碘液不显蓝的活性阈值（%）
    IOD_FAINT: 30,  // 碘液浅蓝的活性阈值（%）
    ACT_OK: 95,     // 达标活性阈值（%）
  },
  observables: {
    h_vaT: {
      expr: '1/(1+pow(10,T_N*(T_LOW-T))+pow(10,T_N*(T-T_HIGH)))',
      label: '温度钟形曲线原值',
    },
    h_vaT37: {
      expr: '1/(1+pow(10,T_N*(T_LOW-T_OPT))+pow(10,T_N*(T_OPT-T_HIGH)))',
      label: '37 ℃ 基准钟形值',
    },
    h_fT: {
      expr: 'h_vaT/h_vaT37',
      label: '温度相对因子',
    },
    h_vaP: {
      expr: '1/(1+pow(10,PH_N*(PH_LOW-pH))+pow(10,PH_N*(pH-PH_HIGH)))',
      label: 'pH 钟形曲线原值',
    },
    h_vaP68: {
      expr: '1/(1+pow(10,PH_N*(PH_LOW-PH_OPT))+pow(10,PH_N*(PH_OPT-PH_HIGH)))',
      label: 'pH 6.8 基准钟形值',
    },
    h_fPH: {
      expr: 'h_vaP/h_vaP68',
      label: 'pH 相对因子',
    },
    h_alive: {
      expr: '(pre==0 ? 1 : 0)',
      label: '酶结构存活系数',
    },
    act: {
      expr: '100*h_fT*h_fPH*h_alive',
      label: '相对酶活性',
      unit: '%',
      desc: '以 37 ℃ · pH 6.8 为 100 % 的相对酶活性',
      formula: '活性 = 100 × 温度因子 × pH 因子 × 存活系数',
      precision: 1,
    },
    iod: {
      expr: '(act>=IOD_CLEAR ? \'淡黄（不显蓝）\' : (act>=IOD_FAINT ? \'浅蓝\' : \'深蓝\'))',
      label: '碘液显色',
      unit: '无量纲',
      desc: '淀粉遇碘的显色：活性低 → 深蓝',
    },
    bub: {
      expr: 'act/100',
      label: '气泡速率',
      unit: '×',
      desc: '过氧化氢酶分解 H₂O₂ 的相对速率',
      precision: 2,
    },
    st: {
      expr: '(h_alive==0 ? \'失活（永久）\' : (act>=ACT_OK ? \'正常\' : \'偏低\'))',
      label: '酶的状态',
      unit: '无量纲',
      desc: '教材 p.84：过酸、过碱或温度过高 → 空间结构破坏 → 永久失活',
    },
  },
  events: [
    {
      key: 'targetHit',
      expr: '((act>=ACT_OK)*(h_alive==1))',
      threshold: 1,
      type: 'threshold',
      message: '最适条件复现成功：活性 ≥ 95 %（35–40 ℃、pH 6.5–8.0、未预处理）',
    },
    {
      key: 'denatured',
      expr: '(h_alive==0)',
      threshold: 1,
      type: 'critical',
      message: '预处理已破坏酶的空间结构：永久失活，调回 37 ℃ / pH 6.8 也回不来',
    },
    {
      key: 'lowTemp',
      expr: '(T<T_LOW)',
      threshold: 1,
      type: 'phase_change',
      message: '低温：活性很低但空间结构稳定，回到最适温度可恢复',
    },
    {
      key: 'highTemp',
      expr: '(T>T_HIGH)',
      threshold: 1,
      type: 'phase_change',
      message: '高温：越过 49 ℃ 后空间结构开始破坏，活性快速下降',
    },
    {
      key: 'extremePH',
      expr: '((pH<=PH_LOW+0.5)*(h_alive==1))',
      threshold: 1,
      type: 'phase_change',
      message: '过酸：酶的空间结构被破坏（永久失活）',
    },
    {
      key: 'extremeBase',
      expr: '((pH>=PH_HIGH-0.5)*(h_alive==1))',
      threshold: 1,
      type: 'phase_change',
      message: '过碱：酶的空间结构被破坏（永久失活）',
    },
  ],
  warnings: [
    '本课最适温度 37 ℃、最适 pH 6.8 为课件设定；教材只给 35~40 ℃ 与 pH 6.5~8.0 的区间结论。',
    '预处理参数在铜匠课件里是五档枚举（未处理 / 0 ℃ / 90 ℃ / 过酸 / 过碱）；本平台参数表按迁移结果保留为 0/1 开关，pre=1 表示已做 90 ℃ 预处理（永久失活）。',
  ],
};
