/**
 * 课件规格 · plasmololysis-step（植物细胞的吸水和失水） ------------------------------------------------
 * 教材：人教版 必修1 第四章第一节「被动运输」（p.62、p.63）
 * 公式原文（铜匠模型）：
 *   渗透方向：水从水的相对含量高的一侧 → 相对含量低的一侧；原生质层相当于半透膜，细胞壁全透
 *   每个细胞的失水比例 w_eq = (C ≤ 阈值) ? 1 : max(0.3, 阈值 / C)
 *   24 个细胞的阈值表 BU（0.090–0.155，主角细胞阈值 0.150）
 *   甘油可透膜进入细胞：有效浓度 C_eff = C·exp(−t/6)，故质壁分离会自动复原
 * 标定原文：
 *   共 24 个细胞；浓度越高分离越多（0.3 g/mL 蔗糖 → 计数 24/24）；液泡变小、紫色变深
 *   清水 → 复原，液泡变大颜色变浅，计数回 0/24；水分子净流出（多经水通道蛋白）
 * 建模说明：平台取平衡态读数（w_eq），并用 time 表达甘油透膜引起的自动复原过程。
 */
import type { CourseSpec } from '../../spec';

export const plasmolysisStepSpec: CourseSpec = {
  id: 'plasmolysis-step',
  title: '植物细胞的吸水和失水',
  constants: {
    HERO_BU: 0.15,     // 主角细胞阈值
    W_MIN: 0.3,        // 失水比例下限
    SEP_LINE: 0.965,   // 判定发生质壁分离的阈值
    GLY_TAU: 6,        // 甘油透膜进入细胞的弛豫时间 s
  },
  tables: {
    BU: [0.120, 0.105, 0.180, 0.190, 0.205, 0.165, 0.140, 0.135, 0.115, 0.150, 0.170, 0.185, 0.110, 0.095, 0.155, 0.145, 0.200, 0.175, 0.100, 0.160, 0.130, 0.195, 0.090, 0.125],
  },
  observables: {
    h_ceff: {
      expr: '(gly==1 ? C*exp(-time/GLY_TAU) : C)',
      label: '有效外界浓度 g/mL',
      desc: '甘油可透膜进入细胞，随时间推移有效浓度下降，质壁分离自动复原',
    },
    h_w9: {
      expr: '(h_ceff<=HERO_BU ? 1 : max(W_MIN, HERO_BU/h_ceff))',
      label: '主角细胞失水比例',
    },
    h_b0: { expr: '(h_ceff>BU[0] ? 1 : 0)', label: '细胞 0 是否分离' },
    h_b1: { expr: '(h_ceff>BU[1] ? 1 : 0)', label: '细胞 1 是否分离' },
    h_b2: { expr: '(h_ceff>BU[2] ? 1 : 0)', label: '细胞 2 是否分离' },
    h_b3: { expr: '(h_ceff>BU[3] ? 1 : 0)', label: '细胞 3 是否分离' },
    h_b4: { expr: '(h_ceff>BU[4] ? 1 : 0)', label: '细胞 4 是否分离' },
    h_b5: { expr: '(h_ceff>BU[5] ? 1 : 0)', label: '细胞 5 是否分离' },
    h_b6: { expr: '(h_ceff>BU[6] ? 1 : 0)', label: '细胞 6 是否分离' },
    h_b7: { expr: '(h_ceff>BU[7] ? 1 : 0)', label: '细胞 7 是否分离' },
    h_b8: { expr: '(h_ceff>BU[8] ? 1 : 0)', label: '细胞 8 是否分离' },
    h_b9: { expr: '(h_ceff>BU[9] ? 1 : 0)', label: '细胞 9 是否分离' },
    h_b10: { expr: '(h_ceff>BU[10] ? 1 : 0)', label: '细胞 10 是否分离' },
    h_b11: { expr: '(h_ceff>BU[11] ? 1 : 0)', label: '细胞 11 是否分离' },
    h_b12: { expr: '(h_ceff>BU[12] ? 1 : 0)', label: '细胞 12 是否分离' },
    h_b13: { expr: '(h_ceff>BU[13] ? 1 : 0)', label: '细胞 13 是否分离' },
    h_b14: { expr: '(h_ceff>BU[14] ? 1 : 0)', label: '细胞 14 是否分离' },
    h_b15: { expr: '(h_ceff>BU[15] ? 1 : 0)', label: '细胞 15 是否分离' },
    h_b16: { expr: '(h_ceff>BU[16] ? 1 : 0)', label: '细胞 16 是否分离' },
    h_b17: { expr: '(h_ceff>BU[17] ? 1 : 0)', label: '细胞 17 是否分离' },
    h_b18: { expr: '(h_ceff>BU[18] ? 1 : 0)', label: '细胞 18 是否分离' },
    h_b19: { expr: '(h_ceff>BU[19] ? 1 : 0)', label: '细胞 19 是否分离' },
    h_b20: { expr: '(h_ceff>BU[20] ? 1 : 0)', label: '细胞 20 是否分离' },
    h_b21: { expr: '(h_ceff>BU[21] ? 1 : 0)', label: '细胞 21 是否分离' },
    h_b22: { expr: '(h_ceff>BU[22] ? 1 : 0)', label: '细胞 22 是否分离' },
    h_b23: { expr: '(h_ceff>BU[23] ? 1 : 0)', label: '细胞 23 是否分离' },
    n: {
      expr: '(dead==1 ? 0 : (h_b0+h_b1+h_b2+h_b3+h_b4+h_b5+h_b6+h_b7+h_b8+h_b9+h_b10+h_b11+h_b12+h_b13+h_b14+h_b15+h_b16+h_b17+h_b18+h_b19+h_b20+h_b21+h_b22+h_b23))',
      label: '发生质壁分离的细胞（共 24 个）',
      unit: '个',
      desc: '24 个表皮细胞中处于质壁分离状态的个数；外界浓度越高，分离的细胞越多',
      precision: 0,
    },
    vol: {
      expr: '(dead==1 ? 100 : h_w9*100)',
      label: '主角液泡体积',
      unit: '%',
      desc: '主角细胞中央液泡的相对体积：失水后液泡变小、紫色变深；吸水复原后液泡变大、颜色变浅',
      precision: 1,
    },
    state: {
      expr: '(dead==1 ? "死细胞 · 不发生质壁分离" : (h_w9<SEP_LINE ? (h_w9>0.85 ? "刚开始分离" : "已明显分离") : "未分离"))',
      label: '主角细胞',
      unit: '无量纲',
      desc: '未分离 / 刚开始分离 / 已明显分离 / 死细胞',
    },
    flow: {
      expr: '(dead==1 ? "无净流动（细胞已死亡）" : (gly==1 ? "甘油透膜进入细胞，水随之内流" : (C>0 ? "水分子净流出（多经水通道蛋白）" : "进出平衡 · 无净流动")))',
      label: '水净流向',
      unit: '无量纲',
      desc: '渗透方向：水从水的相对含量高的一侧流向相对含量低的一侧',
    },
  },
  events: [
    {
      key: 'allSeparated',
      expr: '(n>=24)',
      threshold: 1,
      type: 'threshold',
      message: '24 个细胞全部发生质壁分离：外界浓度远高于细胞液，细胞失水、液泡变小变深',
    },
    {
      key: 'glyRecover',
      expr: '(gly==1)',
      threshold: 1,
      type: 'phase_change',
      message: '甘油能透过原生质层：进入细胞后有效浓度下降，质壁分离自动复原',
    },
    {
      key: 'deadCell',
      expr: '(dead==1)',
      threshold: 1,
      type: 'critical',
      message: '死细胞的原生质层失去选择透过性，不会发生质壁分离（可用来判断细胞死活）',
    },
  ],
  warnings: [
    '细胞壁对水全透，原生质层相当于半透膜；质壁分离的「质」指原生质层，不是细胞质。',
    '平台取平衡态读数；甘油工况用 time 表达自动复原过程（弛豫时间 6 s）。',
  ],
};
