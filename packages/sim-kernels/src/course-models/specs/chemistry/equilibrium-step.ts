/**
 * 课件规格 · equilibrium-step（探究影响化学平衡移动的因素） ---------------------------------------------------------------------------
 * 教材：人教版 选择性必修1 第二章第二节「化学平衡」（p.32）· 实验活动 1 公式原文（铜匠 steps[].eq / eqCal）：   Fe³⁺ + 3SCN⁻ ⇌ Fe(SCN)₃   2Fe³⁺ + Fe = 3Fe²⁺   Cr₂O₇²⁻ + H₂O ⇌ 2CrO₄²⁻ + 2H⁺
 *   2NO₂ ⇌ N₂O₄　ΔH = −56.9 kJ/mol   v正 = v逆（动态平衡）   同一时刻、同温、同体积才可比 标定原文：   铁管：c(FeSCN²⁺) 0.379 → 1.095 mmol/L（FeCl₃ 5 滴），Q = 26 < K = 146 → 正向
 *   铁粉：c(FeSCN²⁺) 1.095 → 0.072 mmol/L，Q = 1.5×10³ > K = 146 → 逆向   铬管：c(CrO₄²⁻) 0.152 → 178 mmol/L（NaOH 5 滴），Q = 5.2×10⁻³⁵ < K = 2.3×10⁻¹⁵ → 正向
 *   铬管加酸：c(CrO₄²⁻) 178 → 1.1×10⁻⁵ mmol/L，Q = 4.1×10⁻⁷ > K → 逆向   温度球：25 ℃ 12.878 mmol/L；70 ℃ 40.726 mmol/L，K = 8.2 < Q = 165.6 → 逆向；
 *           0 ℃ 4.824 mmol/L，K = 1.4×10³ > Q → 正向   未回室温就读数：12.878 → 26.978 mmol/L（偏高 2.09 倍），真值仍是 12.878
 *   考核：c(FeSCN²⁺) ≥ 1.00 mmol/L 并保持 15 s（FeCl₃ 5 滴 → 1.095；KSCN 5 滴 → 0.720） 建模说明：   sys：0 = 铁管（Fe³⁺/SCN⁻）、1 = 铬管（Cr₂O₇²⁻/CrO₄²⁻）、2 = 温度球（NO₂/N₂O₄）。
 *   Q 是「刚改变时」的浓度商：铁管加 nDrop 滴 FeCl₃ 后 Q = K/(1+0.923·nDrop)（5 滴 → 26）；   铬管按 H⁺ 的倍数幂标定：每滴 NaOH 使 c(H⁺) ×0.01085、每滴 H₂SO₄ 使 c(H⁺) ×6.685。
 *   K 只随温度变：NO₂ 体系用 van ’t Hoff K(T) = 165.6·exp(6843.8·(1/(T+273.15) − 1/298.15))。
 *   c(NO₂) 用标准值表 4 个点（0/25/50/70 ℃）做三次插值；errT=1 时按 c(T+25) 读（偏高 2.09 倍）。
 */
import type { CourseSpec } from '../../spec';
/** c(NO₂) 标准值表插值（mol/L）：0 ℃ 4.824、25 ℃ 12.878、50 ℃ 26.978、70 ℃ 40.726 mmol/L */
const NO2_C_TRUE = '(C0_NO2 + C1_NO2*T + C2_NO2*T*T + C3_NO2*T*T*T)';
const NO2_C_HOT =
  '(C0_NO2 + C1_NO2*(T+25) + C2_NO2*(T+25)*(T+25) + C3_NO2*(T+25)*(T+25)*(T+25))';
/** 铁管：铁粉 / 未滴加 / 滴加 FeCl₃ 或 KSCN 后的 c(FeSCN²⁺) */
const FE_MAIN =
  '(iron==1 ? C_FE_IRON : (nDrop==0 ? C_FE0 : ' +
  '(reagent==0 ? (C_FE0 + A_FE*(nDrop/(FE_SAT+nDrop))) : (C_FE0 + A_KSCN*(nDrop/(FE_SAT+nDrop))))))';
/** 铬管：nCr > 0 滴 NaOH（正向），nCr < 0 滴 H₂SO₄（逆向） */
const CR_MAIN =
  '(nCr>0 ? (C_CR0 + (C_CR5-C_CR0)*nCr/5) : (nCr<0 ? C_CR0*pow(C_CRM5/C_CR0, -nCr/5) : C_CR0))';
const NO2_MAIN = '(errT==1 ? ' + NO2_C_HOT + ' : ' + NO2_C_TRUE + ')';
const MAIN_EXPR = '(sys==0 ? ' + FE_MAIN + ' : (sys==1 ? ' + CR_MAIN + ' : ' + NO2_MAIN + '))';
/** 铁管：加铁粉 → Q = 1.5×10³；未滴加 → 标准值表第 2 行基准 26；滴加 → K/(1+0.923·nDrop) */
const FE_Q = '(iron==1 ? Q_FE_IRON : (nDrop==0 ? Q_FE_REF : K_FE/(1+Q_DROP*nDrop)))';
const CR_Q = '(nCr>0 ? K_CR*pow(R_BASE, 2*nCr) : (nCr<0 ? K_CR*pow(R_ACID, 2*(-nCr)) : K_CR))';
/** 温度球：浓度瞬间不变 → Q = 165.6；errT=1 时按误读的 c 算 Q（会误判成逆向） */
const NO2_Q = '(errT==1 ? K_NO2*pow(main/' + NO2_C_TRUE + ', 2) : K_NO2)';
const Q_EXPR = '(sys==0 ? ' + FE_Q + ' : (sys==1 ? ' + CR_Q + ' : ' + NO2_Q + '))';
const K_EXPR =
  '(sys==0 ? K_FE : (sys==1 ? K_CR : K_NO2*exp(DVH*(1/(T+273.15) - 1/T0_ABS))))';
const DIR_EXPR =
  "(Q<K ? '正向移动（Q = ' + Q + ' < K = ' + K + '）' : (Q>K ? '逆向移动（Q = ' + Q + ' > K = ' + K + '）' : '未移动（已达平衡：v(正) = v(逆) ≠ 0）'))";
export const equilibriumStepSpec: CourseSpec = {
  id: 'equilibrium-step',
  title: '探究影响化学平衡移动的因素',
  constants: {
    K_FE: 146, // 铁管体系 25 ℃ 的平衡常数
    K_CR: 2.3e-15, // 铬管体系 25 ℃ 的平衡常数
    K_NO2: 165.6, // NO₂ 体系 25 ℃ 的平衡常数（= 浓度商 Q）
    DVH: 6843.8, // van ’t Hoff 系数 −ΔH/R = 56900/8.314（ΔH = −56.9 kJ/mol）
    T0_ABS: 298.15, // 25 ℃ 的绝对温度
    C_FE0: 3.79e-4, // 铁管初始平衡 c(FeSCN²⁺) = 0.379 mmol/L
    A_FE: 2.0475e-3, // FeCl₃ 滴加的饱和增量系数（5 滴 → 1.095、10 滴 → 1.440 mmol/L）
    A_KSCN: 9.751e-4, // KSCN 滴加的饱和增量系数（5 滴 → 0.720 mmol/L）
    FE_SAT: 9.298, // 滴加饱和常数（拟合 FeCl₃ 5 滴 / 10 滴两点）
    C_FE_IRON: 7.2e-5, // 加铁粉后 c(FeSCN²⁺) = 0.072 mmol/L
    Q_FE_REF: 26, // 标准值表第 2 行：FeCl₃ 5 滴刚改变时 Q = 26
    Q_FE_IRON: 1500, // 加铁粉后 Q = 1.5×10³（> K，逆向）
    Q_DROP: 0.923076923, // Q = K/(1+0.923·nDrop)，使 nDrop=5 时 Q = 26
    C_CR0: 1.52e-4, // 铬管初始 c(CrO₄²⁻) = 0.152 mmol/L
    C_CR5: 0.178, // 滴 5 滴 NaOH 后 c(CrO₄²⁻) = 178 mmol/L
    C_CRM5: 1.1e-8, // 滴 5 滴 H₂SO₄ 后 c(CrO₄²⁻) = 1.1×10⁻⁵ mmol/L
    R_BASE: 0.010849945351647555, // 每滴 NaOH 使 c(H⁺) 变为 0.01085 倍
    R_ACID: 6.685064503333678, // 每滴 H₂SO₄ 使 c(H⁺) 变为 6.685 倍
    C0_NO2: 4.824e-3, // c(NO₂) 三次插值常数项（4.824 mmol/L @ 0 ℃）
    C1_NO2: 1.6383682539682524e-4,
    C2_NO2: 7.080990476190488e-6,
    C3_NO2: -2.99225396825398e-8,
  },
  observables: {
    main: {
      expr: MAIN_EXPR, label: 'c(有色组分)', unit: 'mol/L', desc: '主观测量：c(有色组分)', formula:
        '铁管 c(FeSCN²⁺)、铬管 c(CrO₄²⁻)、温度球 c(NO₂)；教材读数单位为 mmol/L，此处按 mol/L 给出',
      precision: 3,
    },
    Q: {
      expr: Q_EXPR, label: '刚改变时 Q', unit: '无量纲', desc: '测量口径：无量纲；默认工况锚点 26', formula:
        '铁管 Q = c(FeSCN²⁺)/(c(Fe³⁺)·c(SCN⁻))；铬管 Q = c²(CrO₄²⁻)·c²(H⁺)/c(Cr₂O₇²⁻)；温度球 Q = c(N₂O₄)/c²(NO₂)',
      precision: 3,
    },
    K: {
      expr: K_EXPR, label: '平衡常数 K', unit: '无量纲', desc: '测量口径：只随温度变；默认工况锚点 146', formula: 'K 只随温度变：NO₂ 体系 K(T) = 165.6·exp[6843.8·(1/(T+273.15) − 1/298.15)]（ΔH = −56.9 kJ/mol）', precision: 3,
    },
    dir: {
      expr: DIR_EXPR, label: '移动方向', unit: '无量纲', desc: '测量口径：Q 与 K 比较', formula: 'Q < K → 正向移动；Q > K → 逆向移动；Q = K → 未移动（v(正) = v(逆) ≠ 0）', precision: 3,
    },
  },
  events: [
    { key: 'forwardShift', expr: 'Q<K', threshold: 1, type: 'phase_change', message: 'Q < K：正反应速率 > 逆反应速率，平衡正向移动' },

    { key: 'reverseShift', expr: 'Q>K', threshold: 1, type: 'phase_change', message: 'Q > K：逆反应速率 > 正反应速率，平衡逆向移动' },

    { key: 'atEquilibrium', expr: '(Q>=K)*(Q<=K)', threshold: 1, type: 'custom', message: 'Q = K：已达动态平衡，各组分浓度不变（v(正) = v(逆) ≠ 0）' },

    { key: 'ironAdded', expr: 'iron==1', threshold: 1, type: 'phase_change', message: '铁粉把 Fe³⁺ 还原成 Fe²⁺（2Fe³⁺ + Fe = 3Fe²⁺）：c(Fe³⁺) 变小 → Q 变大 > K，平衡逆向移动，红色变浅' },

    { key: 'dropsFe', expr: '(sys==0)*(nDrop>0)', threshold: 1, type: 'phase_change', message: '铁管滴加反应物：Q 变小 < K，平衡正向移动，红色加深（对照管不变）' },

    { key: 'wrongBottle', expr: '(sys==0)*(reagent==1)*(nDrop>0)', threshold: 1, type: 'critical', message: '换错滴瓶（KSCN）：同样 5 滴只能到 0.720 mmol/L，达不到 1.00 的达标线' },

    { key: 'baseAdded', expr: '(sys==1)*(nCr>0)', threshold: 1, type: 'phase_change', message: '加碱中和 H⁺：Q 变小 < K，Cr₂O₇²⁻ + H₂O ⇌ 2CrO₄²⁻ + 2H⁺ 正向移动，橙色转黄' },

    { key: 'acidAdded', expr: '(sys==1)*(nCr<0)', threshold: 1, type: 'phase_change', message: '加酸使 c(H⁺) 变大：Q 变大 > K，平衡逆向移动，溶液回到橙色' },

    { key: 'hotBath', expr: '(sys==2)*(T>=70)', threshold: 1, type: 'phase_change', message: '热水 70 ℃：K = 8.2 < Q = 165.6 → 逆向移动，c(NO₂) 12.878 → 40.726 mmol/L，红棕加深' },

    { key: 'coldBath', expr: '(sys==2)*(T<=0)', threshold: 1, type: 'phase_change', message: '冰水 0 ℃：K = 1.4×10³ > Q = 165.6 → 正向移动，c(NO₂) 降到 4.824 mmol/L，颜色变浅' },

    { key: 'notBackToRoom', expr: 'errT==1', threshold: 1, type: 'critical', message: '未回室温就读数：读数偏高 2.09 倍（12.878 → 26.978 mmol/L），照这个数会误判成「逆向移动」' },

    { key: 'targetHit', expr: '(sys==0)*(reagent==0)*(nDrop>=5)*(main>=1e-3)', threshold: 1, type: 'threshold', message: '考核达标：c(FeSCN²⁺) ≥ 1.00 mmol/L（FeCl₃ 5 滴 → 1.095），保持 15 s' },

  ],
  warnings: [
    '默认工况（params.schema.json）：sys=0（铁管 Fe³⁺/SCN⁻）、nDrop=0、nCr=0、T=25 ℃、reagent=0、iron=0、errT=0 → Q = 26、K = 146。',
    'Q 是「最近一次改动瞬间」的浓度商：默认按标准值表第 2 行（FeCl₃ 5 滴）给基准值 26；把「铁管滴数」拖到 5 滴时 Q 仍是 26、K = 146 → 正向移动，c 由 0.379 升到 1.095 mmol/L，与教材一致。',
    'sys：0 = 铁管（Fe³⁺ + 3SCN⁻ ⇌ Fe(SCN)₃）、1 = 铬管（Cr₂O₇²⁻ + H₂O ⇌ 2CrO₄²⁻ + 2H⁺）、2 = 温度球（2NO₂ ⇌ N₂O₄）。',
    'reagent：0 = FeCl₃ 滴瓶、1 = KSCN 滴瓶（教材「换错滴瓶」情境：KSCN 5 滴只能到 0.720 mmol/L）。',
    'K 只随温度变：NO₂ 体系按 van ’t Hoff 算（0 ℃ → 1.4×10³、25 ℃ → 165.6、70 ℃ → 8.2）；铁管 K = 146、铬管 K = 2.3×10⁻¹⁵ 是 25 ℃ 的值，教材未给这两个体系的温度系数，故不随 T 变。',
    'c(有色组分) 单位按 observables.schema.json 取 mol/L（教材用 mmol/L：铁管 0.379/1.095/0.072，铬管 0.152/178/1.1×10⁻⁵，NO₂ 4.824/12.878/26.978/40.726）。',
    'errT=1：颜色里混着高 25 ℃ 的影响，读数按 c(T+25) 给（25 ℃ → 26.978 mmol/L，真值仍是 12.878），Q 随之被误算为 726.7 > K = 165.6 → 会误判成「逆向移动」。',
    '「铬管加碱」nCr > 0 表示滴 NaOH（正向），nCr < 0 表示滴 H₂SO₄（逆向）；Q 按 H⁺ 的倍数幂标定：每滴 NaOH 使 c(H⁺) 变为 0.01085 倍，每滴 H₂SO₄ 使 c(H⁺) 变为 6.685 倍。',
  ],
};