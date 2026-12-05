/**
 * 课件规格 · chlorine-step（氯气的制备及性质） ---------------------------------------------------------------------------
 * 教材：人教版必修第一册 第二章第二节「氯及其化合物」p.44–52（教材图 2-17 装置） 公式原文（铜匠 steps[].eq / eqCal）：   MnO₂ + 4HCl(浓) —△→ MnCl₂ + Cl₂↑ + 2H₂O   发生 → 除杂（如需要）→ 收集 → 尾气（如需要）
 *   HCl(g) 溶于饱和食盐水   Cl₂ + H₂O ⇌ HCl + HClO   Cl₂ + 2NaOH = NaCl + NaClO + H₂O   2HClO —光照→ 2HCl + O₂↑   向上排空气法 · 长进短出 标定原文：
 *   固体 + 液体，加热；浓盐酸 37 % → 20 % 后停止（稀盐酸与 MnO₂ 不反应）   长进短出 · 进气管口低于液面；先除 HCl，后干燥   ρ(Cl₂) / ρ(空气) = 3.214 / 1.293 = 2.486（同为 0 ℃）   次氯酸见光分解，氯水久置会失效
 *   纯度 ≥ 99.0 % · 集气 ≥ 95 mL · 保持 12 s 课件拟合说明（由简报各步期望现象反推，系数为课件设定）：   r = 0.75·rate·clamp((w − 20)/17, 0, 1) mL/min（rate=40 → 30.0；不加热 → 0）
 *     w(t) = max(20, 37 − 0.2·(rate/40)·t)：浓盐酸随滴加变稀，20 % 时归零（简报只给 37 %→20 % 端点，     未给时间刻度，衰减速率取课件设定）
 *   purity = 100 − HCl% − 水汽%：HCl 0.5/12.0 %（饱和食盐水在位/拆掉）、     水汽 0.1/2.5 %（浓硫酸干燥在位/拆掉）→ 99.4 % / 97.0 % / 87.9 %
 *   ph = 2.10 − 0.0032·light − 0.02·(rate − 40)（light 0→150 s：2.10→1.62）   ccl = (200 + 650·light/150)·(rate/40) mg/L（light 0→150 s：200→850）
 * 单位口径：schema 标注 r='m/s'、ccl='mol/L' 与简报口径不一致，已改为 mL/min、mg/L；
 */
import type { CourseSpec } from '../../spec';
export const chlorineStepSpec: CourseSpec = {
  id: 'chlorine-step',
  title: '氯气的制备及性质',
  constants: {
    R_RATE: 0.75, // (mL/min)/(滴/min)，由 rate=40 → 30.0 mL/min 反推
    RATE_REF: 40, // 滴/min，参考滴加速率
    ACID_START: 37, // %，浓盐酸初始质量分数
    ACID_STOP: 20, // %，稀盐酸与 MnO₂ 不反应的临界质量分数
    ACID_DROP: 0.2, // 质量分数/s（按 rate/40 缩放），浓盐酸变稀速率（课件设定）
    PH0: 2.10, // 氯水初始 pH（light=0、rate=40）
    PH_LIGHT: 0.0032, // pH/s，光照使 HClO 分解、HCl 增多
    PH_RATE: 0.02, // pH/(滴/min)，产气越快氯水越酸（课件设定）
    CCL0: 200, // mg/L，初始 c(Cl⁻)（light=0、rate=40）
    CCL_LIGHT: 650, // mg/L，光照 150 s 后增加的 c(Cl⁻)
    LIGHT_MAX: 150, // s，光照时间上限
    HCl_CLEAN: 0.5, // %，饱和食盐水除 HCl 后的 HCl 杂质
    HCl_DIRTY: 12.0, // %，未除 HCl 时的杂质
    H2O_CLEAN: 0.1, // %，浓硫酸干燥后的水汽
    H2O_DIRTY: 2.5, // %，未干燥时的水汽
    PURITY_TARGET: 99.0, // %，考核纯度线
    VOL_TARGET: 95, // mL，考核集气量
  },
  observables: {
    r: {
      expr:
        '(heat==1 ? (R_RATE*rate*clamp((max(ACID_STOP, ACID_START - ACID_DROP*(rate/RATE_REF)*time) - ACID_STOP)/(ACID_START-ACID_STOP), 0, 1)) : 0)',
      label: 'Cl₂ 产生速率', unit: 'mL/min', desc: '测量口径：课件设定', formula: 'MnO₂ + 4HCl(浓) —△→ MnCl₂ + Cl₂↑ + 2H₂O（不加热不反应；浓盐酸变稀到 20 % 停止）', precision: 3,
    },
    purity: {
      expr: '(r>0 ? (100 - (salt==1 ? HCl_CLEAN : HCl_DIRTY) - (dry==1 ? H2O_CLEAN : H2O_DIRTY)) : 0)', label: '集气瓶纯度', unit: '%', desc: '主观测量：集气瓶纯度', formula: 'HCl(g) 溶于饱和食盐水；先除 HCl，后干燥（浓硫酸）',
      precision: 3,
    },
    ph: {
      expr: '(r>0 ? (PH0 - PH_LIGHT*light - PH_RATE*(rate-RATE_REF)) : 7)', label: '氯水 pH', unit: '无量纲', desc: '测量口径：图 2-16', formula: 'Cl₂ + H₂O ⇌ HCl + HClO；2HClO —光照→ 2HCl + O₂↑（久置失效，pH 下降）',
      precision: 3,
    },
    ccl: {
      expr: '(r>0 ? ((CCL0 + CCL_LIGHT*light/LIGHT_MAX)*(rate/RATE_REF)) : 0)', label: '氯水 c(Cl⁻)', unit: 'mg/L', desc: '测量口径：图 2-16', formula: 'Cl₂ + H₂O ⇌ HCl + HClO；2HClO —光照→ 2HCl + O₂↑（c(Cl⁻) 随光照上升）',
      precision: 3,
    },
  },
  events: [
    {
      key: 'noHeat', expr: '(heat==0 ? 1 : 0)', threshold: 1, type: 'critical', message: '没有加热：浓盐酸与 MnO₂ 不反应，Cl₂ 产生速率为 0.0 mL/min',
    },
    {
      key: 'stopRate', expr: '(heat==1 ? (rate==0 ? 1 : 0) : 0)', threshold: 1, type: 'critical', message: '滴加速率拨到 0：产气停止，收集无法继续（拨回 40 滴/min）',
    },
    {
      key: 'acidDiluted', expr: '(heat==1 ? (r==0 ? 1 : 0) : 0)', threshold: 1, type: 'critical', message: '浓盐酸已变稀到 20 %：稀盐酸与 MnO₂ 不反应，产气停止',
    },
    {
      key: 'noTail', expr: '(tail==0 ? (r>0 ? 1 : 0) : 0)', threshold: 1, type: 'critical', message: '未接 NaOH 尾气吸收：多余氯气排进教室，风险条满格',
    },
    {
      key: 'noSalt', expr: '(salt==0 ? 1 : 0)', threshold: 1, type: 'custom', message: '饱和食盐水段被拆掉：挥发的 HCl 进瓶，杂质 12.0 %',
    },
    {
      key: 'noDry', expr: '(dry==0 ? 1 : 0)', threshold: 1, type: 'custom', message: '浓硫酸干燥段被拆掉：水汽 2.5 %，湿氯气才有漂白性',
    },
    {
      key: 'lightDecomp', expr: '(light>0 ? 1 : 0)', threshold: 1, type: 'custom', message: '氯水见光分解：2HClO —光照→ 2HCl + O₂↑，pH 下降、c(Cl⁻) 上升、久置失效',
    },
    {
      key: 'purityOK', expr: 'purity', threshold: 99, type: 'threshold', message: '集气瓶纯度 ≥ 99.0 % 达标',
    },
    {
      key: 'lowPurity', expr: '(purity<99 ? (purity>0 ? 1 : 0) : 0)', threshold: 1, type: 'critical', message: '集气瓶纯度低于 99.0 %：检查除 HCl 段与干燥段是否接上',
    },
    {
      key: 'volumeOK', expr: '(r*time/60)', threshold: 95, type: 'threshold', message: '集气量 ≥ 95 mL（保持 12 s 即通过考核）',
    },
  ],
  warnings: [
    '参考工况：rate=40 滴/min、light=0、heat=1、salt=1、dry=1、tail=1 → 产生速率 30.0 mL/min、纯度 99.4 %、pH 2.10、c(Cl⁻) 200 mg/L',
    '拆掉饱和食盐水段：纯度 99.4 % → 87.9 %；拆掉浓硫酸干燥段：纯度 99.4 % → 97.0 %',
    '光照 0 → 150 s：pH 2.10 → 1.62、c(Cl⁻) 200 → 850 mg/L（久置氯水失效）',
    '单位按简报口径：r 为 mL/min、ccl 为 mg/L（schema 标注 m/s、mol/L）',
  ],
};
