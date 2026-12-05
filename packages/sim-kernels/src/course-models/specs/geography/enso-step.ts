/**
 * 课件规格 · enso-step（厄尔尼诺与拉尼娜） --------------------------------------------------------------
 * 教材：人教版选择性必修 1 · 第四章第三节「海—气相互作用及其影响」（p.82–87）
 * 公式原文（铜匠模型 xa）：
 *   tWest = 29.5（赤道西太平洋基准水温）
 *   tEast = 29.5 − 8·upw + sstA              （赤道东太平洋水温）
 *   dT    = tWest − tEast = 8·upw − sstA     （东西温差）
 *   iWalker = dT/8；uTrade = 6·iWalker        （信风强度指数，相对倍数）
 *   wEast = (sstA − 1.5)/1.5；wWest = max(0, (1.5 − sstA)/1.5)
 *   pEast = 45·(wEast + 1)；pWest = 45·(wWest − 1)   （沃克环流圈东西支强度）
 *   方向：sstA > 0 厄尔尼诺；sstA < 0 拉尼娜；|sstA| < 0.5 正常
 * 标定原文：
 *   默认 sstA=0、upw=1 → tEast=21.5、dT=8.0；sstA=+1.5 → tEast=23.0、dT=6.5（厄尔尼诺，信风减弱）
 *   sstA=−1.5 → tEast=20.0、dT=9.5（拉尼娜，信风增强）
 */
import type { CourseSpec } from '../../spec';

export const ensoStepSpec: CourseSpec = {
  id: 'enso-step',
  title: '厄尔尼诺与拉尼娜',
  constants: {
    T_WEST: 29.5,
    UPW_K: 8,
    WALKER_K: 6,
    STRONG_TOL: 1.5,
    NORMAL_TOL: 0.5,
  },
  observables: {
    h_sstA: { expr: 'clamp(sstA,-3,3)', label: '东太平洋海温距平 ℃' },
    h_upw: { expr: 'clamp(upw,0.8,1.2)', label: '赤道上升流强度（相对倍数）' },
    tEast: {
      expr: 'T_WEST-UPW_K*h_upw+h_sstA',
      label: '赤道东太平洋水温',
      unit: '℃',
      desc: 'tEast = 29.5 − 8·upw + sstA；上升流越强水温越低',
      precision: 2,
    },
    dT: {
      expr: 'UPW_K*h_upw-h_sstA',
      label: '东西温差',
      unit: '℃',
      desc: 'dT = tWest − tEast = 8·upw − sstA；差越大沃克环流越强',
      precision: 2,
    },
    wEast: {
      expr: '(h_sstA-STRONG_TOL)/STRONG_TOL',
      label: '沃克环流东支强度（相对）',
      unit: '无量纲',
      desc: 'sstA > 1.5 时东支反转（沃克环流崩溃）',
      precision: 2,
    },
    status: {
      expr: '(abs(h_sstA)<NORMAL_TOL ? "正常" : (h_sstA>0 ? "厄尔尼诺" : "拉尼娜"))',
      label: 'ENSO 状态',
      unit: '无量纲',
      desc: 'sstA > 0 厄尔尼诺、< 0 拉尼娜、|sstA| < 0.5 正常',
    },
  },
  events: [
    { key: 'elNino', expr: '(h_sstA>=STRONG_TOL)', threshold: 1, type: 'critical', message: '强厄尔尼诺：东太平洋水温异常升高、沃克环流减弱甚至反转' },
    { key: 'laNina', expr: '(h_sstA<=-STRONG_TOL)', threshold: 1, type: 'critical', message: '强拉尼娜：东太平洋水温异常偏低、沃克环流增强、信风加强' },
  ],
  warnings: [
    'sstA、upw 均为相对距平；tWest 固定 29.5 ℃。',
    'ENSO 通过沃克环流影响全球：厄尔尼诺年份秘鲁渔场减产、我国夏季雨带偏南。',
  ],
};
