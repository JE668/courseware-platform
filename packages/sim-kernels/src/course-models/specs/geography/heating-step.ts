/**
 * 课件规格 · heating-step（大气的受热过程） ------------------------------------------------------------
 * 教材：人教版必修第一册 · 第二章第二节「大气受热过程和热力环流」
 * 公式原文（铜匠模型常量 Ea=340, id=0.06, sm=0.6, ad=0.65, gr=398, cm=0.75, hm=0.95, dm=0.06）：
 *   大气对太阳辐射吸收率 e = 0.06 + (0.6 − 0.06) · cloud/65     （无大气 e = 0）
 *   到达地面 sSfc = 340 · (1 − e) · (1 − alb)；被大气吸收 rAtm = 340 · e
 *   大气逆辐射 lDown = keep · 398，其中
 *     keep = clamp(0.75 + (0.95 − 0.75) · cloud/65 + 0.06 · (ghg − 1), 0.75, 0.95)
 *   夜间净损失 nNight = 398 · (1 − keep)
 * 标定原文：
 *   地面温度 289.4 K、最强波长 10.01 µm（太阳 0.50 µm）；地面长波 398、大气吸收 342、穿出 56（86 %）
 *   到达地面 185、大气逆辐射 342、夜间净损失 56、昼夜温差 7.8
 *   多云：到达 156、逆辐射 357、温差 6.3；温室气体 1.5 倍 → 逆辐射 354、净损失 44、降温 1.6
 *   关大气：到达 340、削弱 0、逆辐射 0、净损失 398、温差 24.9；达标：云量 100 %（6.3）或 GHG 1.5 倍（7.3）
 * 建模说明：昼夜温差按「白天地面净收入 + 夜间净支出按 12 h 折算的地面温度摆幅」给出。
 */
import type { CourseSpec } from '../../spec';

export const heatingStepSpec: CourseSpec = {
  id: 'heating-step',
  title: '大气的受热过程',
  constants: {
    SOLAR_IN: 340,
    ABS_BASE: 0.06,
    ABS_MAX: 0.6,
    CLOUD_REF: 65,
    GROUND_LW: 398,
    KEEP_MIN: 0.75,
    KEEP_MAX: 0.95,
    KEEP_CLOUD: 0.2,
    KEEP_GHG: 0.06,
    SIGMA: 5.67e-8,
    THERMAL_INERTIA: 1e5,
    DAY_SEC: 43200,
  },
  observables: {
    h_absAtm: { expr: 'atm==1 ? (ABS_BASE+(ABS_MAX-ABS_BASE)*cloud/CLOUD_REF) : 0', label: '大气对太阳辐射的吸收率' },
    sSfc: {
      expr: 'SOLAR_IN*(1-h_absAtm)*(1-alb)',
      label: '到达地面的太阳辐射',
      unit: 'W/m²',
      desc: '经过大气削弱和地面反射后真正被地面吸收的部分',
      precision: 1,
    },
    h_rAtm: { expr: 'SOLAR_IN*h_absAtm', label: '大气吸收的太阳辐射' },
    h_keep: { expr: 'atm==1 ? clamp(KEEP_MIN+(KEEP_MAX-KEEP_MIN)*cloud/CLOUD_REF+KEEP_GHG*(ghg-1), KEEP_MIN, KEEP_MAX) : 0', label: '大气对地面长波的保留比例' },
    lDown: {
      expr: 'h_keep*GROUND_LW',
      label: '大气逆辐射',
      unit: 'W/m²',
      desc: '大气吸收地面长波后向下返还给地面的部分，是地面夜间保温的主要来源',
      precision: 1,
    },
    nNight: {
      expr: 'GROUND_LW*(1-h_keep)',
      label: '夜间净损失',
      unit: 'W/m²',
      desc: '地面长波穿过大气窗逃逸到太空的部分',
      precision: 1,
    },
    h_dayNet: { expr: 'sSfc-h_keep*GROUND_LW', label: '白天地面净收入' },
    h_tDayK: { expr: 'pow(sSfc/SIGMA,0.25)', label: '地面辐射平衡温度（白天）K' },
    range: {
      expr: '(h_dayNet-nNight)*DAY_SEC/THERMAL_INERTIA',
      label: '昼夜温差',
      unit: 'K',
      desc: '白天净收入与夜间净损失按 12 h 折算的地面温度摆幅；无大气时最大',
      precision: 1,
    },
    h_tSurfK: { expr: 'pow(GROUND_LW/SIGMA,0.25)', label: '地面辐射温度 K' },
  },
  events: [
    { key: 'cloudTarget', expr: '(cloud>=100)', threshold: 1, type: 'threshold', message: '云量 100 %：大气逆辐射最强、昼夜温差最小（约 6.3 K）' },
    { key: 'ghgTarget', expr: '(ghg>=1.5)', threshold: 1, type: 'threshold', message: '温室气体 1.5 倍：大气逆辐射增强、夜间净损失下降到约 44 W/m²' },
    { key: 'noAtm', expr: '(atm==0)', threshold: 1, type: 'critical', message: '无大气：到达地面的辐射全部被吸收、夜间净损失 398 W/m²、昼夜温差 24.9 K' },
  ],
  warnings: [
    '太阳辐射 340 W/m²、地面长波 398 W/m²、热惯性 1e5 均为课件设定值。',
    '维恩位移：289.4 K 对应最强波长 10.0 µm（红外）；太阳 5772 K 对应 0.50 µm（可见光）。',
  ],
};
