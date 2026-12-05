/**
 * 课件规格 · circulation-step（气压带、风带与三圈环流） -------------------------------------------------
 * 教材：人教版选择性必修 1 · 第三章第二节「气压带和风带」（p.48–53）；第三节案例（p.56–57）
 * 公式原文（铜匠模型 S_，常量 SEASON_MAX=23.4333, SHIFT_MAX=10, BAND_HALF=7）：
 *   太阳直射点纬度 decl = hd 表 4 段正弦（按 month 插值）
 *   气压带/风带季节平移 shift = SHIFT_MAX · month / SEASON_MAX   （度）
 *   副热带高压（北）中心纬度 subN = 30 + shift
 *   罗马所在带 rome = ma(41.9, shift)，按纬度落在哪个带（气压带 ±7°内 / 风带）
 *   七个气压带：赤道低压 0°（上升）、副热带高压 ±30°（下沉）、副极地低压 ±60°（上升）、极地高压 ±90°（下沉）
 * 标定原文：
 *   4 月 → 7 月：直射点 9.7°N → 21.6°N；带系平移 +4.1° → +9.2°；副高中心 34.1°N → 39.2°N；
 *   罗马由「中纬西风带」改受「副热带高压带」控制。
 *   7 月亚洲低压（印度低压，996 hPa）切断副热带高压带；1 月亚洲高压（西伯利亚高压，1036 hPa）切断副极地低压带。
 */
import type { CourseSpec } from '../../spec';

export const circulationStepSpec: CourseSpec = {
  id: 'circulation-step',
  title: '气压带、风带与三圈环流',
  constants: {
    DECL_MAX: 23.4333,
    SHIFT_MAX: 10,        // 带系季节平移幅度（课件设定）
    BAND_HALF: 7,         // 气压带半宽（度）
    SUBTROP_BASE: 30,
    ROME_LAT: 41.9,
  },
  tables: {
    HD: [80, 172, 266, 356, 445],
  },
  observables: {
    h_doy: {
      expr: '(month<=2 ? month+28+31 : (month==3 ? 80 : (month==4 ? 105 : (month==5 ? 135 : (month==6 ? 172 : (month==7 ? 198 : (month==8 ? 228 : (month==9 ? 266 : (month==10 ? 296 : (month==11 ? 326 : 356))))))))))',
      label: '月对应的代表日',
    },
    h_doy2: { expr: '(h_doy<80 ? h_doy+365 : h_doy)', label: '展开到 [80,445]' },
    h_seg: { expr: '(h_doy2<172 ? 0 : (h_doy2<266 ? 1 : (h_doy2<356 ? 2 : 3)))', label: '1/4 年段' },
    h_lo: { expr: 'HD[h_seg]', label: '段起点' },
    h_hi: { expr: 'HD[h_seg+1]', label: '段终点' },
    h_phase: { expr: '((h_doy2-h_lo)/(h_hi-h_lo))', label: '段内相位' },
    decl: {
      expr: 'DECL_MAX*sin(1.5707963*h_phase+h_seg*1.5707963)',
      label: '直射点纬度',
      unit: '°',
      desc: '太阳直射点纬度；二分 0°、夏至 +23°26′、冬至 −23°26′',
      precision: 1,
    },
    shift: {
      expr: 'SHIFT_MAX*h_doy2/DECL_MAX/365*4',
      label: '带系季节平移',
      unit: '°',
      desc: '气压带、风带随直射点整体北移/南移的幅度；夏至最北 +10°',
      precision: 1,
    },
    subN: {
      expr: 'SUBTROP_BASE+shift',
      label: '副热带高压（北）中心纬度',
      unit: '°',
      desc: '随直射点北移，7 月达 39.2°N；教材案例：亚洲低压 996 hPa 切断',
      precision: 1,
    },
    h_absLat: { expr: 'abs(ROME_LAT-shift)', label: '罗马相对赤道的位置（含平移）' },
    h_inSubtrop: { expr: '((abs(ROME_LAT-(SUBTROP_BASE+shift))<=BAND_HALF)*1)', label: '罗马是否在副热带高压带内' },
    h_inEq: { expr: '((abs(ROME_LAT-shift)<=BAND_HALF)*1)', label: '罗马是否在赤道低压带内' },
    h_inSubpolar: { expr: '((abs(ROME_LAT-(60+shift))<=BAND_HALF)*1)', label: '罗马是否在副极地低压带内' },
    rome: {
      expr: '(h_inEq ? "赤道低压带" : (h_inSubtrop ? "副热带高压带" : (h_inSubpolar ? "副极地低压带" : (ROME_LAT>(SUBTROP_BASE+shift) ? (ROME_LAT<(60+shift) ? "中纬西风带" : "极地东风带") : (ROME_LAT>shift ? "东北信风带" : "东南信风带")))))',
      label: '罗马当前所在带',
      unit: '无量纲',
      desc: '按罗马纬度 41.9°N + 季节平移判断；4 月西风带 → 7 月副热带高压带',
    },
  },
  events: [
    { key: 'romeSubtrop', expr: '(h_inSubtrop)', threshold: 1, type: 'phase_change', message: '罗马改受副热带高压带控制（7 月）：炎热干燥、地中海气候夏季特征' },
    { key: 'romeWesterly', expr: '(ROME_LAT>(SUBTROP_BASE+shift))*(ROME_LAT<(60+shift))', threshold: 1, type: 'phase_change', message: '罗马受中纬西风带控制（4 月、10 月）：温和湿润、地中海气候冬季特征' },
    { key: 'asiaLow', expr: '(month>=6)*(month<=8)', threshold: 1, type: 'phase_change', message: '夏季：亚洲低压（印度低压，996 hPa）切断副热带高压带' },
    { key: 'asiaHigh', expr: '(month==12||month==1||month==2)', threshold: 1, type: 'phase_change', message: '冬季：亚洲高压（西伯利亚高压，1036 hPa）切断副极地低压带' },
  ],
  warnings: [
    '带系季节平移幅度 10°、气压带半宽 7° 均为课件设定值（教材只给定性结论：夏北冬南）。',
    '实际气压分布受海陆热力差异强烈扰动：亚欧大陆上 7 月低压、1 月高压是切断气压带的直接原因。',
  ],
};
