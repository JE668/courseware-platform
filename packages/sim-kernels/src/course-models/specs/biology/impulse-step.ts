/**
 * 课件规格 · impulse-step（神经冲动的产生和传导） ---------------------------------------------------------------------------
 * 教材：人教版 选择性必修1 第二章第三节「神经冲动的产生和传导」（p.27、p.28） 公式原文（铜匠模型）：
 *   动作电位峰值 uPeak(na) = 30 + 48·log10(na/100)          （na = 膜外 Na⁺ 相对浓度 %）
 *   膜电位波形 m_ = [[0,−70], [0.12, 峰值], [0.26,−70], [0.4,−74], [0.5,−70]]，段内用平滑插值 p_(x)=x²(3−2x)
 *   动作电位周期 Ap = 2.5 s；锋电位时程 Ei = 0.5 s；后���电位 Kb = −74 mV
 *   递质释放包络 ia(relT)：relT < 0.05 → 0；0.05–0.12 线性升到 1；之后 exp(−(relT−0.12)/0.15)，0.65 s 后归零
 *   递质释放时刻 = 兴奋传到第二电极（轴突位置 19.5，速率 10 单位/s）后 0.05 s
 *   间隙多巴胺 da' = 2500·env − da/τ；τ = 0.04 s（无可卡因）/ 2.0 s（可卡因，转运蛋白失效 → 回收变慢）
 * 标定原文：
 *   静息 −70 mV；Na⁺ 内流峰值 +30 mV；Na⁺ 100/70/60/50/150 % → 峰值 +30.0 / +22.6 / +19.4 / +15.6 / +38.5 mV
 *   突触后膜 −70 → −55 mV；可卡因 → 间隙多巴胺停在 60 % 上下不来、后膜受体由 100 % 降到约 65 %
 *   考核：峰值 ≥ +28.9 mV 保持 15 s（刺激开 · 不阻断 · Na⁺ ≥ 95 %）
 * 建模说明：
 *   本平台把铜匠的逐帧状态机（tick）解析化为「以 time 为相位的静态模型」：
 *   动作电位每 2.5 s 重复一次（h_tau = time % 2.5），递质每 1.95 s 释放一次（h_relT = (time−1.95) % 2.5）。
 *   静态观测量 u 用膜电位波形（recUnit=1 口径），state 用原模型的状态机判定。
 */
import type { CourseSpec } from '../../spec';

export const impulseStepSpec: CourseSpec = {
  id: 'impulse-step',
  title: '神经冲动的产生和传导',
  constants: {
    REST: -70,        // 静息电位 mV（课件设定）
    AHP: -74,         // 后超极化电位 mV
    PEAK_BASE: 30,    // Na⁺ 100 % 时的动作电位峰值 mV
    PEAK_K: 48,       // 峰值对数系数 mV
    T_RISE: 0.12,     // 去极化到峰值 s
    T_REP: 0.26,      // 复极化结束 s
    T_AHP: 0.4,       // 后超极化最低点 s
    T_AP: 0.5,        // 锋电位时程 s
    PERIOD: 2.5,      // 动作电位重复周期 s
    RELEASE_AT: 1.95, // 兴奋传到第二电极的时刻 s
    ENV_LAG: 0.05,    // 递质释放延迟 s
    ENV_RISE: 0.07,   // 释放包络上升段 s
    ENV_TAIL: 0.15,   // 释放包络衰减时间常数 s
    ENV_END: 0.65,    // 释放包络结束 s
    DA_RATE: 2500,    // 多巴胺释放速率系数
    TAU_PLAIN: 0.04,  // 无可卡因时的多巴胺回收时间常数 s
    TAU_COC: 2.0,     // 可卡因时回收时间常数 s（转运蛋白失效）
  },
  observables: {
    h_active: {
      expr: '((stim==1)*(block==0))',
      label: '是否正在刺激',
    },
    h_peak: {
      expr: 'PEAK_BASE+PEAK_K*log10(na/100)',
      label: 'Na⁺ 决定的锋电位峰值 mV',
    },
    h_tau: {
      expr: 'time%PERIOD',
      label: '动作电位相位 s',
    },
    h_ss1: {
      expr: '((h_tau/T_RISE)*((h_tau/T_RISE))*(3-2*(h_tau/T_RISE)))',
      label: '去极化段平滑系数',
    },
    h_ss2: {
      expr: '((((h_tau-T_RISE)/(T_REP-T_RISE))*(((h_tau-T_RISE)/(T_REP-T_RISE)))*(3-2*((h_tau-T_RISE)/(T_REP-T_RISE)))))',
      label: '复极化段平滑系数',
    },
    h_ss3: {
      expr: '((((h_tau-T_REP)/(T_AHP-T_REP))*(((h_tau-T_REP)/(T_AHP-T_REP)))*(3-2*((h_tau-T_REP)/(T_AHP-T_REP)))))',
      label: '后超极化段平滑系数',
    },
    h_ss4: {
      expr: '((((h_tau-T_AHP)/(T_AP-T_AHP))*(((h_tau-T_AHP)/(T_AP-T_AHP)))*(3-2*((h_tau-T_AHP)/(T_AP-T_AHP)))))',
      label: '恢复段平滑系数',
    },
    h_wave: {
      expr: '(h_tau<T_RISE ? (REST+(h_peak-REST)*h_ss1) : (h_tau<T_REP ? (h_peak+(REST-h_peak)*h_ss2) : (h_tau<T_AHP ? (REST+(AHP-REST)*h_ss3) : (h_tau<T_AP ? (AHP+(REST-AHP)*h_ss4) : REST))))',
      label: '膜电位波形 mV',
    },
    h_relT: {
      expr: '(time>=RELEASE_AT ? ((time-RELEASE_AT)%PERIOD) : -1)',
      label: '距上次递质释放的时间 s',
    },
    h_env: {
      expr: '(h_relT<ENV_LAG ? 0 : (h_relT<ENV_END ? (h_relT<ENV_LAG+ENV_RISE ? ((h_relT-ENV_LAG)/ENV_RISE) : exp(-(h_relT-ENV_LAG-ENV_RISE)/ENV_TAIL)) : 0))',
      label: '递质释放包络',
    },
    h_daTau: {
      expr: '(coc==1 ? TAU_COC : TAU_PLAIN)',
      label: '多巴胺回收时间常数 s',
    },
    u: {
      expr: '(h_active==1 ? h_wave : REST)',
      label: '膜电位读数',
      unit: 'mV',
      desc: '静息时稳定在 −70 mV；刺激后按动作电位波形变化',
      precision: 1,
    },
    state: {
      expr: '(block==1 ? \'阻断\' : (stim==0 ? \'静息\' : (h_wave>0 ? \'动作电位\' : ((h_tau>0)*(h_tau<T_AP)==1 ? \'恢复期（不应期）\' : \'静息\'))))',
      label: '状态',
      unit: '无量纲',
      desc: '静息 / 动作电位 / 恢复期 / 阻断',
    },
    peak: {
      expr: '(h_active==1 ? h_peak : REST)',
      label: '峰值电位',
      unit: 'mV',
      desc: '动作电位峰值；膜外 Na⁺ 越低峰值越低；未刺激时显示静息值 −70 mV',
      precision: 1,
    },
    da: {
      expr: '(h_relT<0 ? 0 : 100*exp(-h_relT/h_daTau))',
      label: '间隙多巴胺',
      unit: '%',
      desc: '突触间隙多巴胺相对量；可卡因使转运蛋白失效，回收变慢、含量停在高位',
      precision: 1,
    },
  },
  events: [
    {
      key: 'targetHit',
      expr: '((h_active==1)*(h_peak>=28.9))',
      threshold: 1,
      type: 'threshold',
      message: '峰值 ≥ +28.9 mV：刺激开 · 不阻断 · 膜外 Na⁺ ≥ 95 %',
    },
    {
      key: 'naLow',
      expr: '((h_active==1)*(na<95))',
      threshold: 1,
      type: 'critical',
      message: '膜外 Na⁺ 浓度偏低：动作电位峰值下降',
    },
    {
      key: 'blocked',
      expr: '(block==1)',
      threshold: 1,
      type: 'critical',
      message: '通道被阻断：兴奋传不过去，膜电位维持静息值',
    },
    {
      key: 'cocaine',
      expr: '(coc==1)',
      threshold: 1,
      type: 'custom',
      message: '可卡因使多巴胺转运蛋白失效：间隙多巴胺回收变慢，长期作用后受体数量下降',
    },
    {
      key: 'release',
      expr: '(h_env>0)',
      threshold: 1,
      type: 'phase_change',
      message: '突触小泡释放递质：递质扩散到突触间隙，与后膜受体结合',
    },
  ],
  warnings: [
    '静息电位 −70 mV、锋电位峰值 +30 mV、突触后膜 −55 mV 均为课件设定值；教材只给方向与机制结论。',
    '铜匠原课件用逐帧状态机推进，本规格以 time 作为相位解析化：动作电位周期 2.5 s、递质每 1.95 s 释放一次。',
  ],
};
