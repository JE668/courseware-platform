/**
 * 课件规格 · soil-step（土壤的形成与发育） --------------------------------------------------------------
 * 教材：人教版必修第一册 · 第五章第二节「土壤」（p.90–95）
 * 公式原文（铜匠模型 l_）：
 *   气候归一化 e = (temp−5)/20, n = (rain−200)/1800, s = bio/100
 *   成土速率 r = 0.2 · 10^((e+n)/2)   mm/a
 *   土壤总厚 hSoil = clamp(r·years/10, 0, 90)   cm
 *   淋溶指数 c = (e+n)/2
 *   有机质 C = 9·s·(0.15 + 0.85·n)·(1 − 0.75·e)
 *   om = C · farmK(farm) · clamp(hSoil/15, 0, 1)
 *   颗粒指数 grain = Eu[parent] + (land−1.5)·0.12
 *     parent: 0 砂 0.3 / 1 壤 0.5 / 2 黏 0.7；land: 0 山顶 / 1 山坡 / 2 山麓 / 3 平原
 *   质地 tex：grain<0.33 砂土 / <0.55 壤土 / <0.75 黏壤土 / ≥0.75 黏土
 *   黏粒 clay = clamp(4 + 60·(0.5·grain + 0.5·c), 4, 80)
 *   形成 20 cm 耕作层 t20 = 20/r   年
 * 标定原文：
 *   默认（bio=60, temp=15, rain=800, parent=1, land=2, years=1000, farm=0）：
 *   六层 有机层 1.6/腐殖质 5.9/淋溶 7.0/淀积 5.6/母质 32.1/母岩 47.8 cm，总厚 52.2 cm，
 *   表层有机质 1.46 %，颗粒指数 0.56，壤土，黏粒 33.3 %；
 *   成土速率 1.12 mm/a，形成 20 cm 需 177.8 a；
 *   变暖多雨（temp=25, rain=2000）→ 速率 2.00 mm/a、需 100.0 a、黏粒 50.8 %、有机质 1.35 %；
 *   生物 0 % → 有机层/腐殖质层 0、有机质 0 %、只剩 3 层；
 *   2000 年 → 总厚 90.0 cm、母岩层 10.0 cm；教材区间：形成 20 cm 耕地土壤 100–1000 年；
 *   耕作层 20.9/犁底层 8.0/自然土层 23.3 cm；只用不养 1.10 %、种养结合 1.61 %。
 */
import type { CourseSpec } from '../../spec';

export const soilStepSpec: CourseSpec = {
  id: 'soil-step',
  title: '土壤的形成与发育',
  constants: {
    RATE_BASE: 0.2,
    H_SOIL_MAX: 90,
    OM_BASE: 9,
    LAND_K: 0.12,
    CLAY_K: 60,
    CLAY_BASE: 4,
    H_REF: 15,
  },
  tables: {
    // 母质颗粒指数（parent 0 砂 / 1 壤 / 2 黏）
    EU: [0.3, 0.5, 0.7],
    // farm：0 只用不养 / 1 种养结合 / 2 过度耕作
    FARM_K: [1.0, 1.2, 0.75],
    // 质地阈值
    TEX_T: [0.33, 0.55, 0.75],
  },
  observables: {
    h_e: { expr: '(temp-5)/20', label: '温度归一化' },
    h_n: { expr: '(rain-200)/1800', label: '降水归一化' },
    h_s: { expr: 'bio/100', label: '生物量归一化' },
    h_r: { expr: 'RATE_BASE*pow(10,(h_e+h_n)/2)', label: '成土速率 mm/a' },
    hSoil: {
      expr: 'clamp(h_r*years/10,0,H_SOIL_MAX)',
      label: '土壤总厚',
      unit: 'cm',
      desc: 'r·years/10；2000 年上限 90 cm（含母岩层）',
      precision: 1,
    },
    h_c: { expr: '(h_e+h_n)/2', label: '淋溶指数' },
    h_C: { expr: 'OM_BASE*h_s*(0.15+0.85*h_n)*(1-0.75*h_e)', label: '有机质基数' },
    h_farmK: { expr: 'FARM_K[round(clamp(farm,0,2))]', label: '耕作系数' },
    om: {
      expr: 'h_C*h_farmK*clamp(hSoil/H_REF,0,1)',
      label: '表层有机质',
      unit: '%',
      desc: '受生物量、气候、耕作方式共同决定；只用不养 → 1.10 %、种养结合 → 1.61 %',
      precision: 2,
    },
    h_grain: { expr: 'clamp(EU[round(clamp(parent,0,2))]+(clamp(land,0,3)-1.5)*LAND_K,0,1)', label: '颗粒指数' },
    profileText: {
      expr: '(h_grain<TEX_T[0] ? "砂土" : (h_grain<TEX_T[1] ? "壤土" : (h_grain<TEX_T[2] ? "黏壤土" : "黏土")))',
      label: '土壤质地',
      unit: '无量纲',
      desc: '颗粒指数 < 0.33 砂土 / < 0.55 壤土 / < 0.75 黏壤土 / ≥ 0.75 黏土',
    },
    h_clay: { expr: 'clamp(CLAY_BASE+CLAY_K*(0.5*h_grain+0.5*h_c),CLAY_BASE,80)', label: '黏粒含量' },
    t20: {
      expr: '20/h_r',
      label: '形成 20 cm 耕作层时间',
      unit: '年',
      desc: 't20 = 20/r；教材区间 100–1000 年',
      precision: 1,
    },
  },
  events: [
    { key: 'mature', expr: '(hSoil>=60)', threshold: 1, type: 'phase_change', message: '成熟土壤：总厚 ≥ 60 cm，六层剖面齐全（有机层/腐殖质/淋溶/淀积/母质/母岩）' },
    { key: 'young', expr: '(hSoil<20)', threshold: 1, type: 'phase_change', message: '幼年土壤：总厚 < 20 cm，剖面层次不完整' },
    { key: 'noBio', expr: '(bio==0)', threshold: 1, type: 'critical', message: '无生物：有机层与腐殖质层为 0、有机质 0 %，只剩母质与母岩' },
    { key: 'warmWet', expr: '(h_r>=2)', threshold: 1, type: 'threshold', message: '暖湿气候：成土速率 ≥ 2 mm/a，形成 20 cm 耕作层只需约 100 年' },
  ],
  warnings: [
    '成土速率 r = 0.2·10^((e+n)/2) 是课件拟合公式，教材只给区间 100–1000 年形成 20 cm。',
    '土壤有机质 1 % ≈ 耕作层 20 cm 储碳 25 t/ha（教材引述）。',
  ],
};
