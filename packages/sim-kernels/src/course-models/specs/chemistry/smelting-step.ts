/**
 * 课件规格 · smelting-step（金属冶炼：电解熔融盐 + 铝热）
 * ---------------------------------------------------------------------------
 * 教材：人教版 必修第二册 第八章第一节「自然资源的开发利用 · 金属矿物的开发利用」（教材侧 L1 未直接核实）
 *
 * 公式原文（铜匠 steps[].eq / eqCal）：
 *   2Al₂O₃(熔融) → 4Al + 3O₂↑（电解熔融氧化铝）
 *   Al₂O₃(熔融) + 3C → 2Al + 3CO↑（冰晶石作熔剂，降低熔点）
 *   2Al + Fe₂O₃ → Al₂O₃ + 2Fe（铝热反应，ΔrH° = −851.5 kJ/mol）
 *   W = 2980·U/η（吨铝直流电耗，kW·h/t）
 *
 * 标定原文：
 *   300 kA / 955 ℃ → 日产铝 2.30 t/d、吨铝电耗 12 861 kW·h/t、槽电压 4.100 V、电流效率 95.0 %
 *   I 300 → 400 kA → 3.06 t/d、13 112 kW·h/t、4.180 V
 *   955 → 940 ℃ → 4.245 V、13 068 kW·h/t、效率 96.8 %、日产 2.34 t/d
 *   夜班 935 ℃ → 300 kA 13 241 kW·h/t、320 kA 13 290 kW·h/t（均越 13 100）
 *   关冰晶石 → 0.00 t/d、0 V；槽温 > 985 ℃ 触发事故倒计时
 *
 * 建模说明：
 *   1. 电流效率 η = clamp(0.95 + 0.0012(955 − t), 0.90, 0.97)（下限 90 %、上限 97 %，夜里低温会顶到上限）。
 *   2. 槽电压 U = 4.1 + 0.003(955 − t) + 0.0008(I − 300) + 0.01·max(0, 950 − t)。
 *   3. 日产铝 P = 0.008053·I·η（t/d），吨铝电耗 W = 2980·U/η（kW·h/t）。
 *   4. cry = 0（不投冰晶石）→ 氧化铝不熔，U、P、W、η 全归零。
 */
import type { CourseSpec } from '../../spec';

/** 电流效率（小数） */
const ETA = 'clamp(0.95+0.0012*(955-t),0.9,0.97)';

/** 槽电压 */
const U_EXPR = '(cry==1 ? 4.1+0.003*(955-t)+0.0008*(I-300)+0.01*max(0,950-t) : 0)';

export const smeltingStepSpec: CourseSpec = {
  id: 'smelting-step',
  title: '金属冶炼：电解熔融盐 + 铝热',
  constants: {
    WIN_W: 13100,
    WIN_P: 2.3,
    TRIP_T: 985,
    WARN_T: 970,
    ETA_LO: 0.9,
    ETA_HI: 0.97,
  },
  observables: {
    P: {
      expr: `(cry==1 ? 0.008053*I*${ETA} : 0)`,
      label: '单槽日产铝',
      unit: 't/d',
      desc: '一个电解槽每天产出的铝（随电流与电流效率变化）',
      formula: 'P = 0.008053·I·η（t/d）',
      precision: 2,
    },
    W: {
      expr: `(cry==1 ? 2980*${U_EXPR}/${ETA} : 0)`,
      label: '吨铝直流电耗',
      unit: 'kW·h/t',
      desc: '生产 1 t 铝消耗的直流电能（考核线 13 100 kW·h/t）',
      formula: 'W = 2980·U/η（kW·h/t）',
      precision: 0,
    },
    U: {
      expr: U_EXPR,
      label: '槽电压',
      unit: 'V',
      desc: '电解槽的工作电压（随系列电流与槽温变化）',
      formula: 'U = 4.1 + 0.003(955 − t) + 0.0008(I − 300) + 0.01·max(0, 950 − t)',
      precision: 3,
    },
    eta: {
      expr: `(${ETA})*100`,
      label: '电流效率',
      unit: '%',
      desc: 'η = clamp(0.95 + 0.0012(955 − t), 0.90, 0.97)',
      formula: 'η = clamp(0.95 + 0.0012(955 − t), 0.90, 0.97)',
      precision: 1,
    },
  },
  events: [
    {
      key: 'targetHit',
      expr: '(cry==1)*(t>=950)*(t<=965)*(W<=13100)*(P>=2.3)',
      threshold: 1,
      type: 'threshold',
      message: '考核达标：槽温 950–965 ℃、吨铝电耗 ≤ 13 100 kW·h/t、日产 ≥ 2.30 t/d，保持 15 s',
    },
    {
      key: 'overheat',
      expr: 't>970',
      threshold: 1,
      type: 'critical',
      message: '槽温超过 970 ℃：风险抬头；> 985 ℃ 触发事故倒计时（3 秒内不降温将蚀穿槽衬）',
    },
    {
      key: 'lowTemp',
      expr: 't<940',
      threshold: 1,
      type: 'critical',
      message: '槽温低于 940 ℃：不在电解槽温度带（940–980 ℃）内，电耗与电流效率都出界',
    },
    {
      key: 'noCryolite',
      expr: 'cry==0',
      threshold: 1,
      type: 'phase_change',
      message: '不投冰晶石：氧化铝熔点太高无法电解，槽电压与日产归零',
    },
  ],
  warnings: [
    '默认工况：I = 300 kA、t = 955 ℃、已投冰晶石 → 日产 2.30 t/d、电耗 12 861 kW·h/t、槽电压 4.100 V、效率 95.0 %。',
    '单位口径：日产铝用 t/d（不是无量纲），吨铝电耗用 kW·h/t（不是无量纲），电流效率用 %（不是 kA）。',
    '电流效率下限 90 %、上限 97 %：夜班槽温 935 ℃ 时 η 被顶到 97.0 %，电耗随之升到 13 241 kW·h/t。',
    '考核解：I = 320 kA、t = 955 ℃、已投冰晶石；异常事件会强制把槽温压到 935 ℃ 或拉高温度。',
  ],
};
