/**
 * 课件规格 · insolation-step（太阳直射点的回归运动与四季、五带） --------------------------------------
 * 教材：人教版选择性必修 1 · 第一章「地球的运动」（p.10–14）
 * 公式原文：
 *   正午太阳高度 H = 90° − |φ − δ|（φ=当地纬度、δ=直射点纬度，北正南负）
 *   δ ∈ [−23°26′, +23°26′]；黄赤交角 ε = 23°26′
 *   年内最高 H_max = 90 − max(0, |φ| − ε)；年内最低 H_min = max(0, 90 − (|φ| + ε))
 *   五带界线：±23°26′（回归线）、±66°34′（极圈 = 90° − ε）
 *   四季（气候统计口径）：3–5 春、6–8 夏、9–11 秋、12–2 冬（当地季节按半球翻转）
 * 标定原文：
 *   40°N 夏至 73.4°（73°26′）、冬至 26.6°（26°34′）；80°N 33.4°；赤道 66.6°；40°S 26.6°
 *   观测点从 40°N 拖到赤道：年内最高 73.4 → 90.0，年内最低 26.6 → 66.6，五带由「北温带」变成「热带」
 * 建模说明：decl 由分段正弦表驱动（二分 0°、夏至 +23°26′、秋分 0°、冬至 −23°26′），与铜匠分段一致。
 */
import type { CourseSpec } from '../../spec';

export const insolationStepSpec: CourseSpec = {
  id: 'insolation-step',
  title: '太阳直射点的回归运动与四季、五带',
  constants: {
    DECL_MAX: 23.4333,     // 黄赤交角 23°26′
    TROPIC: 23.4333,       // 回归线纬度
    POLAR: 66.5667,        // 极圈纬度 66°34′
    BAND_TOL: 0.0005,      // 归类容差
    SEASON_TOL: 0.2,       // 直射点方向判定的容差
  },
  tables: {
    // 分段正弦的端点（一年 365 日均分 4 段）：春分前 / 夏至 / 秋分 / 冬至 / 次年春分
    HD: [80, 172, 266, 356, 445],
  },
  observables: {
    h_doy: { expr: 'max(1,min(365,round(doy)))', label: '一年中的第几天' },
    h_doy2: { expr: '(h_doy<80 ? h_doy+365 : h_doy)', label: '展开到 [80, 445]' },
    h_seg: { expr: '(h_doy2<172 ? 0 : (h_doy2<266 ? 1 : (h_doy2<356 ? 2 : 3)))', label: '所处 1/4 年段' },
    h_lo: { expr: 'HD[h_seg]', label: '段起点' },
    h_hi: { expr: 'HD[h_seg+1]', label: '段终点' },
    h_phase: { expr: '((h_doy2-h_lo)/(h_hi-h_lo))', label: '段内相位' },
    decl: {
      expr: 'DECL_MAX*sin(1.5707963*h_phase+h_seg*1.5707963)',
      label: '直射点纬度',
      unit: '°',
      desc: 'δ = 23°26′·sin(...)，二分 0°、夏至 +23°26′、冬至 −23°26′；北纬为正',
      precision: 1,
    },
    noonAlt: {
      expr: 'max(0,90-abs(lat-decl))',
      label: '正午太阳高度',
      unit: '°',
      desc: 'H = 90° − |φ − δ|；直射点上为 90°，极夜时为 0',
      precision: 1,
    },
    h_alat: { expr: 'abs(lat)', label: '纬度绝对值' },
    zone: {
      expr: '(h_alat<=TROPIC+BAND_TOL ? "热带" : (h_alat>=POLAR-BAND_TOL ? (lat>0 ? "北寒带" : "南寒带") : (lat>0 ? "北温带" : "南温带")))',
      label: '五带',
      unit: '无量纲',
      desc: '热带 / 北温带 / 南温带 / 北寒带 / 南寒带，界线 ±23°26′、±66°34′',
    },
    h_nhSeason: { expr: '(h_seg==0 ? "春" : (h_seg==1 ? "夏" : (h_seg==2 ? "秋" : "冬")))', label: '北半球季节' },
    season: {
      expr: '(lat>=0 ? h_nhSeason : (h_nhSeason=="春" ? "秋" : (h_nhSeason=="秋" ? "春" : (h_nhSeason=="夏" ? "冬" : "夏"))))',
      label: '当地季节',
      unit: '无量纲',
      desc: '3–5 春、6–8 夏、9–11 秋、12–2 冬；南半球与北半球相反',
    },
  },
  events: [
    {
      key: 'twiceDirect',
      expr: '(h_alat<=TROPIC)',
      threshold: 1,
      type: 'threshold',
      message: '一年有两次直射：观测点在热带（|φ| ≤ 23°26′）',
    },
    {
      key: 'polarDay',
      expr: '(h_alat>=POLAR)',
      threshold: 1,
      type: 'threshold',
      message: '极昼极夜：观测点在寒带（|φ| ≥ 66°34′）',
    },
    {
      key: 'overhead',
      expr: '(abs(lat-decl)<=SEASON_TOL)',
      threshold: 1,
      type: 'phase_change',
      message: '太阳正午直射头顶：观测点恰好在直射点纬度',
    },
  ],
  warnings: [
    '教材算例：40°N 夏至正午太阳高度 73°26′、冬至 26°34′，赤道年内最低 66°34′。',
    '四季按气候统计口径（3–5 春…），与天文四季（二分二至）不同。',
  ],
};
