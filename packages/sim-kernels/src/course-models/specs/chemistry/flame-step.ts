/**
 * 课件规格 · flame-step（焰色试验与原子光谱） ---------------------------------------------------------------------------
 * 教材：人教版 必修第一册 第二章第一节「焰色试验」（p.40–41）+ 选择性必修2 第一章第一节「原子光谱」 公式原文（铜匠 steps[].eq / eqCal）：   E = hc / λ = 1239.8 / λ(nm) eV · 焰色 = 电子跃迁放出的光
 *   焰色试验：火焰特征色 → 试样所含金属元素   MCl + 火焰 → 特征焰色   Na 3p → 3s：589.0 nm 与 589.6 nm（钠双线）   K 5p → 4s：404.4 nm（紫）   吸收线 ↔ 发射线：同一对能级
 *   Li / Na / K / Ca / Sr / Cu 的焰色与主谱线 标定原文：   主读数 589.2 nm，火焰黄（碳酸钠试样）   铜试样：铂丝未洗净时火焰黄（钠干扰可见度 3.53），洗净后变绿（0.009）；主谱线两次都是 498 nm
 *   钠：狭缝 0.30 → 0.05 mm，主读数 589.2 → 589.0，两条线相距 0.6 nm；狭缝 0.50 mm 又并成一条，只能读中点 589.2
 *   钾：钴玻璃关 → 火焰黄（钠干扰可见度 2.14）；开 → 火焰紫（0.119），主谱线 404.4 nm；589 nm 干扰被压到紫线的 1/18   能量：钠 589.0 nm → 2.10 eV；钾 404.4 nm → 3.07 eV
 *   六种：锂紫红 670.8 → 钠黄 589.0 → 钾紫 404.4 → 钙砖红 622 → 锶洋红 682 → 铜绿 498（带中心）   考核：钾盐 + 洗净的铂丝 + 蓝色钴玻璃 + 发射光谱 → 紫色、404.4 nm，保持 15 s 建模说明：
 *   试样 salt：0 锂、1 钠、2 钾、3 钙、4 锶、5 铜、6 铷、7 钡、8 铯、9 未知试样、10 空白对照。   钠双线按仪器分辨能力决定读数：狭缝 ≤ 0.05 mm（Δλ_min = 0.6 nm）时读较强的 589.0 nm，
 *   否则读强度 1.0 : 0.5 的加权中点 589.2 nm。   分辨 res = 最小可分辨波长差 Δλ_min = 0.6 nm ×（slit/0.05 mm）= 12·slit nm（按教材口径线性外推）。
 *   钴玻璃只改颜色不改主谱线；铂丝未洗净时铜试样被残留钠盐盖成黄色（教材只给铜这一组数据）。
 */
import type { CourseSpec } from '../../spec';
export const flameStepSpec: CourseSpec = {
  id: 'flame-step',
  title: '焰色试验与原子光谱',
  constants: {
    HC_EV_NM: 1239.8, // h·c = 1239.8 eV·nm
    RES_0: 0.6, // 狭缝 0.05 mm 时的最小可分辨波长差 nm（仪器分度）
    RES_PER_MM: 12, // Δλ_min = 12·slit nm（0.6 nm / 0.05 mm，教材口径线性外推）
    NA_LINE_A: 589.0, // 钠双线：强线
    NA_LINE_B: 589.6, // 钠双线：弱线
    NA_MERGED: 589.2, // 两条线并成一条时的强度加权中点（1.0 : 0.5）
    NA_WEAK: 0.5, // 弱线相对强度
  },
  tables: {
    // 试样 → 主谱线波长 nm（0 锂、1 钠、2 钾、3 钙、4 锶、5 铜、6 铷、7 钡、8 铯、9 未知、10 空白）
    LAM: [670.8, 589.0, 404.4, 622, 682, 498, 780.0, 553.5, 455.7, 0, 0],
  },
  observables: {
    lam: {
      expr: '(salt==1 ? (slit<=0.05 ? NA_LINE_A : NA_MERGED) : LAM[salt])', label: '主谱线波长 λ', unit: 'nm', desc: '主观测量：主谱线波长 λ', formula:
        '钠双线 589.0 / 589.6 nm（仪器分不开时读加权中点 589.2 nm）；K 5p → 4s 404.4 nm；Ca、Sr、Cu 为带状光谱，读带中心',
      precision: 3,
    },
    flame: {
      expr:
        `(salt==0 ? '紫红（锂）' : (salt==1 ? '黄（钠）' : (salt==2 ? (cobalt==1 ? '紫（钾，透过蓝色钴玻璃）' : '黄（钾被碳酸钾里的微量钠盐盖住）') : (salt==3 ? '砖红（钙）' : (salt==4 ? '洋红（锶）' : (salt==5 ? (clean==1 ? '绿（铜）' : '黄（铂丝未洗净，残留钠盐把铜绿盖住）') : (salt==6 ? '紫红（铷）' : (salt==7 ? '黄绿（钡）' : (salt==8 ? '蓝紫（铯）' : (salt==9 ? '未知（待鉴定）' : '无火焰（空白对照）'))))))))))`,
      label: '火焰颜色', unit: '无量纲', desc: '测量口径：教材色名', formula:
        '焰色试验：火焰特征色 → 试样所含金属元素；钾必须透过蓝色钴玻璃（滤去黄光，589 nm 干扰压到紫线的 1/18）',
      precision: 3,
    },
    e: {
      expr: 'lam>0 ? HC_EV_NM/lam : 0', label: '光子能量 E', unit: 'eV', desc: '测量口径：hc / λ', formula: 'E = hc/λ = 1239.8/λ eV：钠 589.0 nm → 2.10 eV；钾 404.4 nm → 3.07 eV；锂 670.8 nm → 1.85 eV', precision: 3,
    },
    res: {
      expr: 'RES_PER_MM*slit', label: '光谱仪分辨', unit: 'nm', desc: '测量口径：分度 0.6 nm', formula: '最小可分辨波长差 Δλ_min = 0.6 nm ×（slit/0.05 mm）：狭缝 0.05 mm → 0.6 nm（能分开钠双线）', precision: 3,
    },
  },
  events: [
    {
      key: 'doubletMerged', expr: '(salt==1)*(slit>0.05)', threshold: 1, type: 'custom', message: '狭缝太宽，钠的两条线并成一条：只能读强度加权中点 589.2 nm，不能当成精确到 0.1 nm 的单一波长',
    },
    {
      key: 'doubletResolved', expr: '(salt==1)*(slit<=0.05)', threshold: 1, type: 'phase_change', message: '钠双线分开了：589.0 与 589.6 nm 相距 0.6 nm，主读数取较强的 589.0 nm',
    },
    {
      key: 'cobaltOff', expr: '(salt==2)*(cobalt==0)', threshold: 1, type: 'critical', message: '没戴蓝色钴玻璃：碳酸钾里的微量钠盐盖住钾的紫色，火焰显黄（钠干扰可见度 2.14）',
    },
    {
      key: 'cobaltOn', expr: '(salt==2)*(cobalt==1)', threshold: 1, type: 'phase_change', message: '透过蓝色钴玻璃：黄光被滤去，589 nm 的干扰压到紫线的 1/18，看得见钾的紫色',
    },
    {
      key: 'dirtyWire', expr: 'clean==0', threshold: 1, type: 'critical', message: '铂丝没洗净：残留的钠盐把上一种试样的颜色带过来（铜试样被黄色盖住，可见度 3.53）',
    },
    {
      key: 'cleanWire', expr: 'clean==1', threshold: 1, type: 'custom', message: '铂丝已用盐酸洗净并灼烧到与原来火焰颜色相同：看到的才是试样自己的焰色',
    },
    {
      key: 'absorbMode', expr: 'absorb==1', threshold: 1, type: 'phase_change', message: '切到吸收模式：同一对能级，吸收线与发射线位置相同（差不超过 1 nm）',
    },
    {
      key: 'bandSpectrum', expr: '(salt>=3)*(salt<=5)', threshold: 1, type: 'custom', message: '钙、锶、铜是带状光谱：读的是带中心（622 / 682 / 498 nm）',
    },
    {
      key: 'photonEnergy', expr: 'lam>0', threshold: 1, type: 'custom', message: '光子能量 E = hc/λ = 1239.8/λ eV：波长越短，能级差越大，放出的光能量越高',
    },
    {
      key: 'potassiumTarget', expr: '(salt==2)*(cobalt==1)*(clean==1)*(absorb==0)', threshold: 1, type: 'threshold', message: '焰色试验 · 验出钾达标：钾盐 + 洗净的铂丝 + 蓝色钴玻璃 + 发射光谱，看到紫色、读出 404.4 nm，保持 15 s',
    },
  ],
  warnings: [
    '默认工况（params.schema.json）：salt=1（碳酸钠试样）、slit=0.30 mm、cobalt=0、clean=1、absorb=0 → 主谱线 589.2 nm（钠双线并成一条时的中点）、火焰黄、E = 2.104 eV、分辨 3.6 nm。',
    '试样 salt：0 锂（紫红 670.8）、1 钠（黄 589.0/589.6）、2 钾（紫 404.4）、3 钙（砖红 622）、4 锶（洋红 682）、5 铜（绿 498）、6 铷（紫红 780.0）、7 钡（黄绿 553.5）、8 铯（蓝紫 455.7）、9 未知试样、10 空白对照。',
    '钠双线：狭缝 ≤ 0.05 mm 时仪器能分开 0.6 nm 的两条线，主读数 589.0 nm；狭缝更宽（0.30 / 0.50 mm）时只能读强度 1.0 : 0.5 的加权中点 589.2 nm。',
    '钴玻璃只改颜色不改主谱线：钾在两种状态下主谱线都是 404.4 nm，变的是 589.0 nm 干扰线的亮度。',
    '铂丝未洗净（clean=0）时残留钠盐把铜的绿色盖成黄色；教材只给了铜试样这一组数据，其它试样不受此模型影响。',
    '吸收模式（absorb=1）只把发射线变成暗线，位置不变（差不超过 1 nm）；空白的 9 / 10 号试样没有主谱线，E 记 0。',
    '光谱仪分辨 res 取最小可分辨波长差 Δλ_min = 0.6 nm ×（slit/0.05 mm）= 12·slit nm；单位按教材用 nm（observables.schema.json 标「无量纲」）。',
    '光子能量 e 用 E = hc/λ = 1239.8/λ eV；observables.schema.json 的单位写作 h，此处按教材用 eV。',
    '考核过程里 5 s / 10 s 的两次干扰（钴玻璃被取走、铂丝被污染）由课件脚本处理：分别把 cobalt 置 0、clean 置 0 即可。',
  ],
};
