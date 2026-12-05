/**
 * 课件规格 · sulfur-step（硫、二氧化硫、浓硫酸的性质与不同价态含硫物质的转化）
 * ---------------------------------------------------------------------------
 * 教材：人教版 必修第二册 第五章第一节「硫及其化合物」（印刷 p.2–8、p.10）与实验活动5「不同价态含硫物质的转化」（印刷 p.30）
 *
 * 公式原文（铜匠 steps[].eq / eqCal）：
 *   2H₂SO₄(浓) + Cu △ CuSO₄ + SO₂↑ + 2H₂O
 *   S + Fe △ FeS（0 → −2）
 *   SO₂ + H₂O ⇌ H₂SO₃；SO₂ 使品红 / 酸性 KMnO₄ 褪色（+4 → +6）
 *   Na₂S + H₂SO₃ → 0 价 S（淡黄色浑浊，−2 与 +4 → 0）
 *
 * 标定原文：
 *   通入 SO₂ 0 → 5 → 10 → 30 mL：品红颜色残留 100.0 → 50.0 → 0.0 → 0.0 %
 *   紫石蕊只变红不褪（残留 100.0 %）；酸性 KMnO₄ 通 5 mL 即全褪（只用品红的一半）
 *   加热已褪色的品红 → 残留回到 100.0 %（已复原）
 *   拔棉团：风险 0.85；塞回：风险 0.10
 *   达标：浓硫酸 + 加热、通入 ≥ 20 mL、棉团塞着、保持 15 s
 *
 * 建模说明：
 *   1. exp（实验工况）：0 = 硫粉 + 铁粉灼热、1 = 浓硫酸与铜制 SO₂、2 = H₂SO₃ 滴入 Na₂S 归中；
 *      tube（试剂）：0 = 品红、1 = 紫石蕊、2 = 酸性 KMnO₄。
 *   2. 反应条件：exp 0 只看「是否加热」；exp 1 要求「加热 + 浓硫酸」缺一不可；exp 2 常温即发生。
 *   3. 已通入 SO₂ 体积 V 只在 exp 1（且条件满足）时等于滑块读数，其余工况为 0。
 *   4. 颜色残留：品红按 V 线性褪色（10 mL 全褪），石蕊恒 100 %，酸性 KMnO₄ 按 V 线性褪色（5 mL 全褪）；
 *      品红褪色后开启「加热复原」则回到 100 %。
 */
import type { CourseSpec } from '../../spec';

export const sulfurStepSpec: CourseSpec = {
  id: 'sulfur-step',
  title: '硫、二氧化硫、浓硫酸的性质与不同价态含硫物质的转化',
  constants: {
    RED_FULL_ML: 10,
    KMO4_FULL_ML: 5,
    RISK_TAIL_ON: 0.1,
    RISK_TAIL_OFF: 0.85,
    WIN_ML: 20,
  },
  observables: {
    red: {
      expr: '(clamp(tube,0,2)==1 ? 100 : (clamp(tube,0,2)==2 ? max(0,100-100*(((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1)*(clamp(exp,0,2)==1) ? clamp(so2,0,30) : 0)/5) : ((warm==1)*((((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1)*(clamp(exp,0,2)==1) ? clamp(so2,0,30) : 0)>0) ? 100 : (max(0,100-100*(((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1)*(clamp(exp,0,2)==1) ? clamp(so2,0,30) : 0)/10)))))',
      label: '检验管的颜色残留',
      unit: '%',
      desc: '检验管中品红 / 石蕊 / 酸性 KMnO₄ 剩余的颜色比例',
      precision: 1,
    },
    phen: {
      expr: "(clamp(exp,0,2)==0 ? ((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1 ? '灼热玻璃棒引燃·生成黑色 FeS' : '未加热·不反应') : (clamp(exp,0,2)==1 ? ((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1 ? '剧烈冒泡·生成 SO₂' : '几乎不反应') : '淡黄色浑浊·硫析出'))",
      label: '现象',
      unit: '无量纲',
      desc: '当前实验工况下观察到的现象',
      precision: 3,
    },
    V: {
      expr: '(((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1)*(clamp(exp,0,2)==1) ? clamp(so2,0,30) : 0)',
      label: '通入 SO₂',
      unit: 'mL',
      desc: '已经通入检验管的 SO₂ 体积（只有浓硫酸与铜制气工况才非零）',
      precision: 1,
    },
    oxi: {
      expr: "(clamp(exp,0,2)==0 ? ((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1 ? '0 → −2（得 2 e⁻，还原剂 Fe）' : '0（未反应）') : (clamp(exp,0,2)==2 ? '−2 与 +4 → 0（归中）' : ((clamp(tube,0,2)==2)*((((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1)*(clamp(exp,0,2)==1) ? clamp(so2,0,30) : 0)>0) ? '+4 → +6（失 2 e⁻，氧化剂 KMnO₄）' : ((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1 ? '+6 → +4（得 2 e⁻，还原剂 Cu）' : '+4（无变化）'))))",
      label: 'S 价态',
      unit: '无量纲',
      desc: '硫元素价态的升降方向与得失电子数',
      precision: 3,
    },
    risk: {
      expr: '(tail==1 ? 0.1 : 0.85)',
      label: '尾气风险',
      unit: '无量纲',
      desc: '棉团是否塞住管口（拔掉时 SO₂ 逸出，风险 0.85）',
      precision: 2,
    },
  },
  events: [
    {
      key: 'win',
      expr: '(((clamp(exp,0,2)==1)*((clamp(tube,0,2)==1 ? 100 : (clamp(tube,0,2)==2 ? max(0,100-100*(((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1)*(clamp(exp,0,2)==1) ? clamp(so2,0,30) : 0)/5) : ((warm==1)*((((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1)*(clamp(exp,0,2)==1) ? clamp(so2,0,30) : 0)>0) ? 100 : (max(0,100-100*(((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1)*(clamp(exp,0,2)==1) ? clamp(so2,0,30) : 0)/10)))))<=0.05))*((((clamp(exp,0,2)==0 ? heat==1 : (clamp(exp,0,2)==1 ? (heat==1)*(acid==1) : 1))==1)*(clamp(exp,0,2)==1) ? clamp(so2,0,30) : 0)>=20))*(((heat==1)*(acid==1))*(tail==1))',
      threshold: 1,
      type: 'custom',
      message: '漂白达标：浓硫酸 + 加热、通入 SO₂ ≥ 20 mL、品红全褪、棉团塞着',
    },
    {
      key: 'tailLeak',
      expr: '(tail==0)',
      threshold: 1,
      type: 'critical',
      message: '棉团被拿掉：SO₂ 逸出，管口出现刺激性烟带，风险升到 0.85',
    },
    {
      key: 'diluteAcid',
      expr: '((clamp(exp,0,2)==1)*(acid==1))*((heat==0))',
      threshold: 1,
      type: 'phase_change',
      message: '稀硫酸 + 常温：稀硫酸与铜不反应，SO₂ 根本不会产生',
    },
  ],
  warnings: [
    '默认工况：浓硫酸 + 加热、品红、已塞棉团 → 品红颜色残留 100.0 %。',
    '单位口径：颜色残留用 %、已通入 SO₂ 用 mL。',
    '石蕊只变红不褪色（残留恒 100 %），酸性 KMnO₄ 只需 5 mL 即全褪（品红需 10 mL）。',
    '达标参考工况：浓硫酸 + 加热、通入 20 mL → 品红全褪、残留 0.0 %。',
  ],
};
