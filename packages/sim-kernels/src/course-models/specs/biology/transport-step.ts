/**
 * 课件规格 · transport-step（物质跨膜运输） --------------------------------------------------------------
 * 教材：人教版 必修1 第四章「细胞的物质输入和输出」（p.62）
 * 公式原文（铜匠模型）：
 *   净流量 J = 系数 ×（外界浓度 C − 细胞内浓度 100）
 *     氧（自由扩散） 0.25·(C−100)；葡萄糖（协助扩散） 0.03·(C−100)·N
 *     K⁺：主动 0.6·N（需 ATP 且有蛋白）+ 漏 0.01·(C−100)；大分子 3（胞吞）/ 分泌蛋白 −3（胞吐），均需 ATP
 *   方向：|J| < 0.05 视为无净流动
 * 标定原文：
 *   氧 C=120 → +5.0；C=0 → −25.0；C=60 → −10.0（与蛋白数量无关）
 *   葡萄糖 N=5 → +3.0，N=10 → +6.0，N=0 → 0.0
 *   K⁺ 有 ATP、C=20、N=10 → +5.2（主动运输 · 消耗 ATP）；断供能 → −0.8（协助扩散 · 通道蛋白 · 不消耗）
 *   大分子 +3.0（胞吞）、分泌蛋白 −3.0（胞吐），与浓度、蛋白数量无关
 * 建模说明：平台参数 sub 0–4 = 氧/葡萄糖/K⁺/大分子/分泌蛋白；细胞内浓度固定 100。
 */
import type { CourseSpec } from '../../spec';

export const transportStepSpec: CourseSpec = {
  id: 'transport-step',
  title: '物质跨膜运输',
  constants: {
    C_IN: 100,     // 细胞内浓度
    K_O2: 0.25,    // 氧自由扩散系数
    K_GLU: 0.03,   // 葡萄糖协助扩散系数
    K_PUMP: 0.6,   // K⁺ 主动运输泵系数
    K_LEAK: 0.01,  // K⁺ 通道漏流系数
    J_ENDO: 3,     // 胞吞净流量
    J_EXO: -3,     // 胞吐净流量
    ZERO: 0.05,    // 净流动判定阈值
  },
  observables: {
    h_dC: { expr: '(C-C_IN)', label: '浓度差' },
    h_pump: { expr: '((atp==1)*(N>0))', label: '泵是否工作' },
    h_protein: {
      expr: '(sub==1 ? "载体蛋白" : (sub==2 ? (h_pump==1 ? "载体蛋白" : "通道蛋白") : ((sub==3)+(sub==4)>0 ? "囊泡" : "不需要蛋白")))',
      label: '转运蛋白类型',
    },
    J: {
      expr: '(sub==0 ? K_O2*h_dC : (sub==1 ? K_GLU*h_dC*max(0,N) : (sub==2 ? (h_pump==1 ? K_PUMP*max(0,N) : 0)+K_LEAK*h_dC : (sub==3 ? (atp==1 ? J_ENDO : 0) : (sub==4 ? (atp==1 ? J_EXO : 0) : 0)))))',
      label: '净流量',
      unit: '相对单位',
      desc: '正数表示净进入细胞，负数表示净排出细胞；氧与浓度差成正比，葡萄糖还需要转运蛋白',
      precision: 1,
    },
    mode: {
      expr: '(sub==0 ? "自由扩散" : (sub==1 ? "协助扩散" : (sub==2 ? (h_pump==1 ? "主动运输" : "协助扩散 · 通道蛋白") : (sub==3 ? "胞吞" : (sub==4 ? "胞吐" : "自由扩散")))))',
      label: '方式',
      unit: '无量纲',
      desc: '自由扩散 / 协助扩散 / 主动运输 / 胞吞 / 胞吐',
    },
    dir: {
      expr: '(abs(J)<ZERO ? "无净流动" : (J>0 ? "净进入细胞" : "净排出细胞"))',
      label: '方向',
      unit: '无量纲',
      desc: '顺浓度梯度为进入，逆浓度梯度为排出；无净流动表示进出相等',
    },
    energy: {
      expr: '(sub==2 ? (h_pump==1 ? "消耗 ATP" : "不消耗") : ((sub==3)+(sub==4)>0 ? (atp==1 ? "消耗 ATP" : "停滞（不耗能也不运输）") : "不消耗"))',
      label: '能量',
      unit: '无量纲',
      desc: '主动运输与胞吞胞吐消耗 ATP；自由扩散与协助扩散不消耗能量',
    },
  },
  events: [
    {
      key: 'targetHit',
      expr: '((sub==2)*(h_pump==1)*(J>=3.5)*(J<=5.5))',
      threshold: 1,
      type: 'threshold',
      message: 'K⁺ 净流量落在 3.5–5.5：供能打开、外界浓度 ≤ 50、载体蛋白 ≥ 7 个',
    },
    {
      key: 'pumpOff',
      expr: '((sub==2)*(atp==0))',
      threshold: 1,
      type: 'critical',
      message: '供能断开：泵停止，只剩经通道的漏流，方向翻成排出细胞',
    },
    {
      key: 'noProtein',
      expr: '((sub==1)*(N==0))',
      threshold: 1,
      type: 'critical',
      message: '转运蛋白为 0：葡萄糖无法穿过磷脂双分子层，净流量为 0',
    },
    {
      key: 'reverse',
      expr: '(J<-0.05)',
      threshold: 1,
      type: 'phase_change',
      message: '净流量为负：物质净排出细胞（对应组织里二氧化碳扩散出细胞那一幕）',
    },
  ],
  warnings: [
    '细胞内浓度固定为 100（相对值），外界浓度 C 可在 0–120 之间拖动。',
    '氧的净流量与转运蛋白数量、供能都无关；葡萄糖需要转运蛋白；K⁺ 逆浓度梯度时要靠泵消耗 ATP。',
  ],
};
