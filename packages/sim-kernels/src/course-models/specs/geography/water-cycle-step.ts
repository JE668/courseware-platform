/**
 * 课件规格 · water-cycle-step（水循环的过程与地理意义） --------------------------------------------------
 * 教材：人教版必修第一册 · 第三章第一节「水循环」（p.46–49）
 * 公式原文（铜匠模型 r_，常量 Mp=1100, wp=490, Ru=0.9, Tu=0.35, Au=0.15, Sp=0.75, Tp=0.35, Ep=0.5, land=0.29）：
 *   海洋蒸发 Eo = Mp·sun = 1100·sun
 *   水汽输送 F = (cyc==0||cyc==1) ? (trans/100)·Eo·(land/(1−land)) : 0
 *   陆地降水 Pl = (cyc==0||cyc==2) ? wp·sun : F
 *   蒸腾 Tr = Pl·Sp·(plant/100)；土面蒸发 Esoil = Pl − Tr；蒸散 ET = Tr + Esoil
 *   下渗比 kinf = min(Ru, Tu + Au·(plant/100))
 *   田块下渗 I = kinf · Pl
 *   陆地径流入海 R = (Pl − ET) · (1 − Tp·mulch)
 *   更新周期 renew = Cp[body]（教材表 3.1：江河 16 d、湖泊 17 a、深层地下水 1400 a、高山冰川 1600 a、极地冰川 9700 a、海洋 2500 a）
 * 标定原文：
 *   默认（sun=1, trans=10, plant=40, cyc=0, mulch=0）：海洋蒸发 1100、海上降水 990、径流回海 110、
 *   陆地降水 759、下渗 110、地表径流 159，主读数「陆地径流入海」269；蒸散总量 490（蒸腾 147 + 土面蒸发 343）；
 *   太阳加倍 → Eo 1540、F 377、Pl 1063、地表径流 222；植被 80 % → Tr 294、Esoil 196、下渗 126.6、径流 142.7；
 *   输送 20 % → F 539、Pl 1029；砂田 → 下渗 335、土面蒸发 172、地表径流 106；达标：输送 14 % + 砂田 → 377/427。
 */
import type { CourseSpec } from '../../spec';

export const waterCycleStepSpec: CourseSpec = {
  id: 'water-cycle-step',
  title: '水循环的过程与地理意义',
  constants: {
    OCEAN_EVAP: 1100,
    LAND_P_BASE: 490,
    KINF_MAX: 0.9,
    KINF_BASE: 0.35,
    KINF_PLANT: 0.15,
    TR_K: 0.75,
    MULCH_K: 0.35,
    LAND_FRAC: 0.29,
  },
  tables: {
    // 教材表 3.1：水体更新周期（body: 江河/湖泊/深层地下水/高山冰川/极地冰川/海洋）
    CP: [16, 17, 1400, 1600, 9700, 2500],
  },
  observables: {
    h_sun: { expr: 'clamp(sun,0.4,1.6)', label: '太阳辐射（相对倍数）' },
    h_plant: { expr: 'clamp(plant,0,100)/100', label: '植被覆盖度' },
    h_Eo: { expr: 'OCEAN_EVAP*h_sun', label: '海洋蒸发 mm/a' },
    h_F: { expr: '(cyc==0||cyc==1) ? (trans/100)*h_Eo*(LAND_FRAC/(1-LAND_FRAC)) : 0', label: '水汽输送 mm/a' },
    Pl: {
      expr: '(cyc==0||cyc==2) ? LAND_P_BASE*h_sun : h_F',
      label: '陆地降水',
      unit: 'mm/a',
      desc: '海陆间循环 = 基准陆地降水 + 水汽输送；陆地内循环只靠本地蒸散',
      precision: 1,
    },
    h_Tr: { expr: 'Pl*TR_K*h_plant', label: '植物蒸腾 mm/a' },
    h_ET: { expr: 'Pl*(TR_K*h_plant+(1-TR_K))', label: '蒸散总量 mm/a' },
    h_kinf: { expr: 'min(KINF_MAX,KINF_BASE+KINF_PLANT*h_plant)', label: '下渗比例' },
    I: {
      expr: 'h_kinf*Pl',
      label: '下渗',
      unit: 'mm/a',
      desc: '田块下渗量，受植被覆盖度调节（植被越多下渗越大）',
      precision: 1,
    },
    R: {
      expr: '(Pl-h_ET)*(1-MULCH_K*mulch)',
      label: '陆地径流入海',
      unit: 'mm/a',
      desc: '主读数：陆地降水扣除蒸散后回到海洋的部分；砂田（mulch）会抑制',
      precision: 1,
    },
    renew: {
      expr: 'CP[min(5,round(body))]',
      label: '水体更新周期',
      unit: '年（江河为天）',
      desc: '教材表 3.1：江河 16 d、湖泊 17 a、深层地下水 1400 a、高山冰川 1600 a、极地冰川 9700 a、海洋 2500 a',
      precision: 1,
    },
  },
  events: [
    { key: 'sandy', expr: '(mulch==1)', threshold: 1, type: 'phase_change', message: '砂田（mulch）：抑制土面蒸发、促进下渗、地表径流减小' },
    { key: 'landOnly', expr: '(cyc==1)', threshold: 1, type: 'phase_change', message: '陆地内循环：陆地降水全靠本地蒸散、径流入海为 0' },
    { key: 'oceanOnly', expr: '(cyc==2)', threshold: 1, type: 'phase_change', message: '海上内循环：陆地降水为 0，仅海洋内部蒸发-降水' },
    { key: 'target', expr: '(trans>=14)*(mulch==1)', threshold: 1, type: 'threshold', message: '考核达标：水汽输送 ≥ 14 % 且铺砂田，径流入海 ≥ 320、田块下渗 ≥ 180' },
  ],
  warnings: [
    '海洋蒸发 1100、海上降水 990、径流回海 110 为课件设定值（示意）；教材只给定性结论。',
    '蒸散总量在植被覆盖度改变时保持不变（蒸腾 + 土面蒸发 此消彼长）。',
  ],
};
