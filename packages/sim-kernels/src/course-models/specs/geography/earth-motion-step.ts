/**
 * 课件规格 · earth-motion-step（地球自转与昼夜交替、时差） --------------------------------------------
 * 教材：人教版选择性必修 1 · 第一章第一节「地球的自转与公转」（p.2–9）
 * 公式原文：
 *   太阳直射点纬度 δ 由黄赤交角 ε = 23°26′ 与一年中的位置（hd 表 4 段）决定
 *   正午太阳高度 H = 90° − |φ − δ|
 *   昼长 = 24 · arccos(−tanφ · tanδ) / 180°   （极昼 24 h、极夜 0 h）
 * 标定原文：
 *   40°N 夏至 73°26′ / 冬至 26°34′；北极圈夏至极昼
 *   教材算例：莫斯科（东三区）17:30 → 北京（东八区）22:30（+5 h）
 * 建模说明：main 是综合视图读数，按 stepIndex 给出当前步骤对应的文字读数（教材算例逐条对应）。
 */
import type { CourseSpec } from '../../spec';

export const earthMotionStepSpec: CourseSpec = {
  id: 'earth-motion-step',
  title: '地球自转与昼夜交替、时差',
  constants: {
    DECL_MAX: 23.4333,
    TROPIC: 23.4333,
    POLAR: 66.5667,
  },
  tables: {
    HD: [80, 172, 266, 356, 445],
  },
  observables: {
    h_idx: { expr: 'min(8,round(stepIndex))', label: '步骤索引' },
    h_doy: { expr: '(h_idx<4 ? 172 : (h_idx<6 ? 356 : 80))', label: '对应日期（夏至/冬至/春分）' },
    h_seg: { expr: '(h_idx<4 ? 1 : (h_idx<6 ? 3 : 0))', label: '所处 1/4 年段' },
    h_lo: { expr: 'HD[h_seg]', label: '段起点' },
    h_hi: { expr: 'HD[h_seg+1]', label: '段终点' },
    h_phase: { expr: '((h_doy-h_lo)/(h_hi-h_lo))', label: '段内相位' },
    h_decl: { expr: 'DECL_MAX*sin(1.5707963*h_phase+h_seg*1.5707963)', label: '直射点纬度' },
    h_H: { expr: '90-abs(40-h_decl)', label: '北京（40°N）正午太阳高度' },
    h_daylen: { expr: '24*acos(-1*tan(0.6981)*tan(h_decl*0.01745))/3.1416', label: '40°N 昼长 h' },
    main: {
      expr: '(h_idx==0 ? "地球自转：自西向东，24 h 一圈" : (h_idx==1 ? "昼夜交替：24 h 自转周期，晨昏线把地球分成昼夜两半" : (h_idx==2 ? "时差：东早西晚，经度每差 15 度、地方时差 1 小时" : (h_idx==3 ? "地方时：莫斯科东三区 17:30 到北京东八区 22:30，差 5 小时" : (h_idx==4 ? "夏至 40 度N：正午太阳高度 73.4 度、昼长 14.8 小时" : (h_idx==5 ? "夏至北极圈：极昼 24 小时" : (h_idx==6 ? "冬至 40 度N：正午太阳高度 26.6 度、昼长 9.2 小时" : (h_idx==7 ? "春分秋分：全球昼夜等长 12 小时" : "黄赤交角 23 度26 分，是四季五带的根本原因"))))))))',
      label: '综合视图读数',
      unit: '无量纲',
      desc: '按 stepIndex 给出当前步骤对应的教材算例/结论文字',
    },
  },
  warnings: [
    '教材算例：莫斯科（东三区，45°E）17:30 → 北京（东八区，120°E）22:30，经度差 75°、时差 5 h。',
    '昼长公式：L = 24·arccos(−tanφ·tanδ)/180°，|φ|≥极圈时取 0/24。',
  ],
};
