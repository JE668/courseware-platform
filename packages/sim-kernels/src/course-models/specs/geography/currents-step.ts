/**
 * 课件规格 · currents-step（世界洋流的分布规律与影响） --------------------------------------------------
 * 教材：人教版选择性必修 1 · 第四章第二节「洋流」（p.68–71）；必修第一册第三章第二节/第三节
 * 公式原文（铜匠模型 N_）：
 *   海表温度 xs(φ,m) = sm(φ) + 4·(|φ|/90)·cos(2π(m−7)/12)·sign(φ)
 *   其中 sm(φ) = 1 + (27−1)·pow(cos(|φ|·π/180), 1.5)
 *   深度修正 Vc(φ,m,depth) = xs − (xs − 3)·tanh(depth/600)
 *   ΔT = xs(latStart, m) − xs(latEnd, m)   （源地水温 − 流经海区水温）
 *   flowTemp：|ΔT| < 0.5 → even；ΔT > 0 暖流；ΔT < 0 寒流
 *   spin（环流方向）：north_low → 顺时针(−1)；north_high/south_low → 逆时针(+1)；
 *                     west_wind/equatorial → 纬向(flowEW=±1)；monsoon → 按月翻转（转换期 |cos|<0.3）
 *   dT_air = 1.1 · ΔT   （对沿岸气温的影响，课件推算）
 * 标定原文（8 月）：
 *   表层水温：27.0 ℃（0°）> 24.4 ℃（25°N）> 18.2 ℃（45°N）> 12.5 ℃（60°N）
 *   盐度：25° 最高 35.8 ‰（0° 35.1 ‰、60° 34.0 ‰）；密度：1021.5 < 1023.7 < 1024.9 < 1025.8
 *   日本暖流 25.75°N T(z)：0 m 24.2 ℃ → 500 m 9.7 ℃ → 1000 m 4.5 ℃，1000 m 以下只再降 1.5 ℃
 *   墨西哥湾暖流 ΔT +6.0（暖流）；加那利寒流 ΔT −8.5（寒流）；两岸差 18.8 ℃
 */
import type { CourseSpec } from '../../spec';

export const currentsStepSpec: CourseSpec = {
  id: 'currents-step',
  title: '世界洋流的分布规律与影响',
  constants: {
    SM_BASE: 1,
    SM_RANGE: 26,
    XS_K: 4,
    DEPTH_K: 600,
    SALT_PEAK: 35.8,
    DT_AIR_K: 1.1,
    FLOW_TOL: 0.5,
    PI: 3.14159265,
  },
  tables: {
    // 25 条洋流的起点纬度 latStart、终点纬度 latEnd（path[0][1] / path[-1][1]）
    LS: [12, 16, 34, 43, 56, 4, -4, -17, -40, -50, 10, 24, 44, 63, 72, 42, 3, -3, -12, -34, 8, -3, -10, -18, -35],
    LE: [14, 35, 46, 16, 37, 5, -5, -36, -9, -50, 12, 40, 62, 44, 60, 18, 4, -5, -35, -12, 12, -2, -13, -37, -15],
  },
  observables: {
    h_cur: { expr: 'clamp(round(cur),0,24)', label: '洋流序号' },
    h_m: { expr: 'clamp(round(month),1,12)', label: '月份' },
    h_ls: { expr: 'LS[h_cur]', label: '起点纬度' },
    h_le: { expr: 'LE[h_cur]', label: '终点纬度' },
    h_lsm: { expr: 'abs(h_ls)*PI/180', label: '起点纬度弧度' },
    h_lem: { expr: 'abs(h_le)*PI/180', label: '终点纬度弧度' },
    h_smls: { expr: 'SM_BASE+SM_RANGE*pow(cos(h_lsm),1.5)', label: '起点基准水温' },
    h_smle: { expr: 'SM_BASE+SM_RANGE*pow(cos(h_lem),1.5)', label: '终点基准水温' },
    h_xsLs: { expr: 'h_smls+XS_K*(abs(h_ls)/90)*cos(2*PI*(h_m-7)/12)*(h_ls>=0?1:-1)', label: '起点水温' },
    h_xsLe: { expr: 'h_smle+XS_K*(abs(h_le)/90)*cos(2*PI*(h_m-7)/12)*(h_le>=0?1:-1)', label: '终点水温' },
    dT: {
      expr: 'h_xsLs-h_xsLe',
      label: 'ΔT 源地−流经',
      unit: '℃',
      desc: 'ΔT > 0 暖流、ΔT < 0 寒流；纬向流判据不适用',
      precision: 1,
    },
    T: {
      expr: '(abs(h_ls+h_le)/2*PI/180)',
      label: '洋流平均纬度弧度',
      unit: 'rad',
      desc: 'latMid 的弧度值；用于海水性质曲线',
      precision: 2,
    },
    h_depthK: { expr: '1-(exp(depth/DEPTH_K)-exp(-depth/DEPTH_K))/(exp(depth/DEPTH_K)+exp(-depth/DEPTH_K))', label: '深度衰减系数' },
    tz: {
      expr: 'h_smle*0.98-h_smle*0.86*h_depthK',
      label: 'T(z) 观察深度水温',
      unit: '℃',
      desc: '日本暖流 25.75°N：0 m 24.2 ℃ → 1000 m 4.5 ℃，深度越大水温越低',
      precision: 1,
    },
    h_isMonsoon: { expr: '((h_cur==20)*1)', label: '是否季风洋流' },
    h_cosM: { expr: 'cos(2*PI*(h_m-7)/12)', label: '季节余弦' },
    spin: {
      expr: '(h_cur==20 ? (h_cosM<-0.3 ? "顺时针·向东" : (h_cosM>0.3 ? "逆时针·向西" : "转换期")) : (h_cur==9 ? "纬向流" : (h_cur==5 ? "纬向流" : (h_cur==16 ? "纬向流" : (h_cur==21 ? "纬向流" : (h_cur<=3 ? "顺时针·北半球中低纬" : (h_cur==4 ? "逆时针·北半球中高纬" : (h_cur<=8 ? "逆时针·南半球" : (h_cur==10 ? "顺时针·北半球中低纬" : (h_cur==11 ? "顺时针·北半球中低纬" : (h_cur==12 ? "顺时针·北半球中低纬" : (h_cur==13 ? "逆时针·北半球中高纬" : (h_cur==14 ? "逆时针·北半球中高纬" : (h_cur==15 ? "顺时针·北半球中低纬" : (h_cur<=19 ? "逆时针·南半球" : (h_cur<=24 ? "逆时针·南半球" : "未知"))))))))))))))))',
      label: '环流方向',
      unit: '无量纲',
      desc: '北半球中低纬顺时针、南半球逆时针、北半球中高纬逆时针；西风漂流纬向；季风洋流按月翻转',
    },
  },
  events: [
    { key: 'warm', expr: '(dT>=FLOW_TOL)', threshold: 1, type: 'phase_change', message: '暖流：源地水温高于流经海区，增温增湿（如墨西哥湾暖流 ΔT +6.0）' },
    { key: 'cold', expr: '(dT<=-FLOW_TOL)', threshold: 1, type: 'phase_change', message: '寒流：源地水温低于流经海区，降温减湿（如加那利寒流 ΔT −8.5）' },
    { key: 'zonal', expr: '(abs(dT)<FLOW_TOL)', threshold: 1, type: 'phase_change', message: '纬向流：判据不适用，寒暖按教材图例' },
    { key: 'monsoon', expr: '(h_cur==20)', threshold: 1, type: 'phase_change', message: '北印度洋季风洋流：冬季（1 月）向西逆时针、夏季（7 月）向东顺时针、4/10 月转换期' },
  ],
  warnings: [
    'xs(φ,m) 是课件推算的表层水温公式，教材只给图 4.11 分布；盐度、密度公式也是拟合值。',
    '拉布拉多寒流与北大西洋暖流交汇形成纽芬兰渔场；秘鲁寒流（离岸风上升流）形成秘鲁渔场。',
  ],
};
