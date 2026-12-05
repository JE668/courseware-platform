/**
 * 课件规格 · corrosion-step（金属的腐蚀与防护 · 暖贴的设计与制作） ---------------------------------------------------------------------------
 * 教材：人教版选择性必修1 第四章第三节「金属的腐蚀与防护」· 研究与实践「暖贴的设计与制作」 公式原文（铜匠 steps[].eq）：   负极 Fe − 2e⁻ = Fe²⁺   正极 2H₂O + O₂ + 4e⁻ = 4OH⁻（吸氧腐蚀）；2H⁺ + 2e⁻ = H₂↑（析氢腐蚀）
 *   Fe + 2H⁺ = Fe²⁺ + H₂↑；2Fe + O₂ + 2H₂O = 2Fe(OH)₂ 标定原文（steps[].eqCal）：   主读数 h = 58 mm（食盐水 · 加碳粉 · 接触空气 · 放置 30 min），暖贴 48.5 ℃，Fe²⁺ 检出（蓝色）
 *   隔绝空气 h = 0 mm（30 min 也不动）；只有铁钉 30 min 只升到 23 mm；加碳粉后 58 mm（快 2.5 倍）   换稀盐酸 h 由 58 → −8 mm（30 min 时 −8 mm、10 min 时 −4 mm），暖贴与 Fe²⁺ 检验不受影响
 *   10 min：碳粉 5 % 31.8 ℃、20 % 39.0 ℃、40 % 42.7 ℃；30 min 最高 49.6 ℃（趋于 50 ℃ 上限）   接锌块：h 照样升到 63 mm，但 Fe²⁺ 检验变成未检出（铁被保护）
 *   错误操作链②：食盐水换成蒸馏水 → 离子太少 → 30 min 液柱只有 10 mm（偏差 −48 mm） 建模说明：   液柱 h（mm，教材口径；schema 标 m）：     食盐水（吸氧腐蚀）h = 基准·t/30，基准 = 58（加碳粉）/ 23（纯铁）/ 63（接锌块）；
 *     隔绝空气时 O₂ 断供 → h = 0；     稀盐酸（析氢腐蚀）h = −8·(t/30)^0.6309，幂指数由教材两点（10 min −4 mm、30 min −8 mm）反推；     蒸馏水离子太少 → h = 10·t/30（30 min 10 mm，偏差 −48 mm）。
 *   暖贴温度 T（℃，教材口径；schema 标 K）：T = 20 + 30·(1 − exp(−t/τ))，τ = 4.45/√mix min；     升温上限 ΔT = 30 ℃（对应教材「趋于 50 ℃ 上限」）；τ ∝ 1/√mix（碳粉越多阴极面积越大升温越快），
 *     该式复现教材 31.8 / 39.0 / 48.5 / 42.7 / 48.2 / 49.6 ℃；隔绝空气 → 20.0 ℃（完全不再发热）。   Fe²⁺ 检验（铁氰化钾）：锌块保护铁时未检出；食盐水必须接触空气；稀盐酸靠 H⁺ 析氢腐蚀不需要空气；     蒸馏水离子不足 → 未检出。
 * 单位口径：schema 把 h 标成 m、temp 标成 K，教材分别是 mm 与 ℃，此处按教材口径出数并在 warnings 说明。
 */
import type { CourseSpec } from '../../spec';
export const corrosionStepSpec: CourseSpec = {
  id: 'corrosion-step',
  title: '金属的腐蚀与防护：暖贴的设计与制作',
  constants: {
    T_ROOM: 20,         // 室温 ℃
    DT_MAX: 30,         // 暖贴升温上限（℃），对应教材「趋于 50 ℃ 上限」
    TAU_COEF: 4.45,     // 升温时间常数 τ = TAU_COEF/√mix（min）
    H_SALT_CARBON: 58,  // 食盐水 + 碳粉 + 空气，30 min 液柱 mm（教材锚点）
    H_SALT_PURE: 23,    // 只有铁钉，30 min 液柱 mm
    H_SALT_ZN: 63,      // 接锌块，30 min 液柱 mm
    H_ACID_30: 8,       // 稀盐酸，30 min 液柱下降量 mm
    ACID_POW: 0.6309,   // 析氢液柱幂指数，由 10 min −4 mm / 30 min −8 mm 反推
    H_WATER_30: 10,     // 蒸馏水，30 min 液柱 mm（教材：偏差 −48 mm）
  },
  observables: {
    h: {
      expr:
        "env==0 ? (air==0 ? 0 : (zn==1 ? H_SALT_ZN : (carbon==1 ? H_SALT_CARBON : H_SALT_PURE))*t/30) : (env==1 ? -H_ACID_30*pow(t/30, ACID_POW) : (air==0 ? 0 : H_WATER_30*t/30))",
      label: '导管中液柱高度 h', unit: 'mm', desc: '主观测量：导管中液柱高度 h；默认工况锚点 58', formula:
        '吸氧腐蚀 2H₂O + O₂ + 4e⁻ = 4OH⁻（O₂ 被消耗 → 管内压强减小 → 液柱上升）；' +
        '析氢腐蚀 Fe + 2H⁺ = Fe²⁺ + H₂↑（H₂ 顶下液柱）',
      precision: 3,
    },
    temp: {
      expr: 'air==0 ? T_ROOM : T_ROOM + DT_MAX*(1 - exp(-(t/(TAU_COEF/sqrt(mix)))))', label: '暖贴温度 T', unit: '℃', desc: '测量口径：0.1 ℃ 分度', formula: 'T = 20 + 30·(1 − exp(−t/τ))，τ = 4.45/√mix min，升温上限 50 ℃',
      precision: 3,
    },
    fe: {
      expr: "((zn==0)*(t>0)*((env==0)*(air==1) + (env==1))) ? '检出（蓝色）' : '未检出'", label: 'Fe²⁺ 检验', unit: '无量纲', desc: '测量口径：铁氰化钾', formula: 'Fe − 2e⁻ = Fe²⁺；接锌块后铁被保护，Fe²⁺ 检验未检出', precision: 3,
    },
    dir: {
      expr: "h>0 ? '上升（吸氧腐蚀）' : (h<0 ? '下降（析氢腐蚀）' : '不动')", label: '液柱方向', unit: '无量纲', desc: '测量口径：文字读数', formula: 'O₂ 被消耗 → 管内压强减小 → 液柱上升；H₂ 生成 → 液柱下降；无气体消耗 → 不动', precision: 3,
    },
  },
  events: [
    {
      key: 'airOff', expr: 'air==0', threshold: 1, type: 'phase_change', message: '隔绝空气：O₂ 断供，吸氧腐蚀停止，液柱不再上升、暖贴不再发热',
    },
    {
      key: 'saltRise', expr: '((env==0)*(air==1)*(h>0))', threshold: 1, type: 'phase_change', message: '吸氧腐蚀：O₂ 被消耗，管内压强减小，液柱上升',
    },
    {
      key: 'acidDrop', expr: '((env==1)*(h<0))', threshold: 1, type: 'phase_change', message: '析氢腐蚀：H₂ 不断放出，把液柱顶下去',
    },
    {
      key: 'waterWeak', expr: 'env==2', threshold: 1, type: 'custom', message: '蒸馏水：离子太少，30 min 液柱只有 10 mm（偏差 −48 mm）',
    },
    {
      key: 'feDetected', expr: '((zn==0)*(t>0)*((env==0)*(air==1) + (env==1)))', threshold: 1, type: 'custom', message: '铁氰化钾检验：Fe²⁺ 检出（蓝色）',
    },
    {
      key: 'znProtect', expr: 'zn==1', threshold: 1, type: 'custom', message: '接上锌块：铁被保护，Fe²⁺ 未检出（断开锌块后重新检出）',
    },
    {
      key: 'warmOK', expr: 'temp', threshold: 45, type: 'threshold', message: '暖贴温度 ≥ 45.0 ℃，达标',
    },
    {
      key: 'warmHot', expr: 'temp', threshold: 49.5, type: 'custom', message: '暖贴接近 50 ℃ 上限',
    },
    {
      key: 'noRise', expr: '((env==0)*(h<=0))', threshold: 1, type: 'critical', message: '食盐水装置液柱没有上升：吸氧腐蚀没有发生（检查空气是否打开）',
    },
  ],
  warnings: [
    'schema 把 h 标成 m、temp 标成 K，教材口径分别是 mm 与 ℃；本规格按教材口径出数（默认 h = 58 mm、暖贴 48.5 ℃）。',
    '液柱装置与暖贴是两个装置：暖贴温度随碳粉比例 mix 变化，液柱高度不随 mix 变化（教材第 6 步：30 min 时液柱仍为 58 mm）。',
    '析氢腐蚀的液柱下降量按幂律 −8·(t/30)^0.6309 拟合（教材只给 10 min −4 mm、30 min −8 mm 两点）。',
    '蒸馏水档 env=2 取 30 min 液柱 10 mm，依据教学脚本「错误操作链②：食盐水换成蒸馏水 → 离子太少」。',
    '默认工况取 params.schema.json 的 carbon=1、air=1（食盐水 · 加碳粉 · 接触空气 · 30 min），此时 h = 58 mm 为教材锚点。',
  ],
};
