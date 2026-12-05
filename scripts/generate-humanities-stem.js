#!/usr/bin/env node
/**
 * 生成语文/数学/英语三科知识点教学内容
 * 每个知识点包含 4 个 JSON：params.schema / observables.schema / teaching-script / questions / textbook-ref
 * 每条带 sceneType，供学生端参数化 3D 场景模板渲染。
 *
 * 用法：node scripts/generate-humanities-stem.js
 */

const fs = require('fs');
const path = require('path');

const CONTENT_DIR = path.resolve(__dirname, '../packages/teaching-content/knowledge-points');

// ---------------------------------------------------------------------------
// 三科知识点定义。sceneType 决定学生端用哪个参数化 3D 模板渲染。
// 可用 sceneType:
//   function-curve   — 函数曲线/图像（数学）
//   solid-geometry   — 立体几何（数学）
//   concept-map      — 概念/意象关联图（语文）
//   structure-tree   — 句子/篇章结构树（英语、语文）
//   text-cloud       — 词汇/意象云（英语、语文）
// ---------------------------------------------------------------------------

const KNOWLEDGE_POINTS = {
  math: [
    {
      id: 'quadratic-function-graph', title: '二次函数的图像与性质', sceneType: 'function-curve',
      chapter: '二次函数', chapterTitle: '二次函数', section: '二次函数的图像', sectionTitle: '抛物线', grade: 9, semester: 1,
      mainline: '为什么二次函数的图像一定是抛物线？开口方向、顶点、对称轴由谁决定？',
      params: [
        { key: 'a', label: '二次项系数 a', unit: '无量纲', min: -3, max: 3, step: 0.1, default: 1, affects: ['opening', 'vertexY', 'axisX'], description: '决定开口方向与宽窄' },
        { key: 'b', label: '一次项系数 b', unit: '无量纲', min: -6, max: 6, step: 0.1, default: 0, affects: ['vertexX', 'axisX', 'vertexY'], description: '影响对称轴位置' },
        { key: 'c', label: '常数项 c', unit: '无量纲', min: -6, max: 6, step: 0.1, default: 0, affects: ['vertexY'], description: '抛物线与 y 轴交点' },
      ],
      observables: [
        { key: 'opening', label: '开口方向', unit: '无量纲', description: 'a>0 向上，a<0 向下', precision: 0 },
        { key: 'vertexX', label: '顶点横坐标', unit: '无量纲', description: '-b/2a', precision: 3 },
        { key: 'vertexY', label: '顶点纵坐标', unit: '无量纲', description: '顶点值', precision: 3 },
        { key: 'axisX', label: '对称轴', unit: '无量纲', description: 'x = -b/2a', precision: 3 },
      ],
      teachingSteps: [
        { k: '认识 a 的作用', t: 'a 决定开口方向和宽窄：a>0 向上，|a| 越大越窄' },
        { k: '顶点与对称轴', t: '对称轴 x = -b/2a，顶点纵坐标代入即得' },
        { k: '平移关系', t: 'y = a(x-h)²+k 是由 y=ax² 平移得到的' },
      ],
      questions: [
        { stem: '二次函数 y = ax² + bx + c 的对称轴是', options: ['x = b/2a', 'x = -b/2a', 'x = -b/a', 'x = c'], correct: 1, explanation: '配方或求导可得对称轴 x = -b/(2a)。', difficulty: 2 },
        { stem: 'a < 0 时抛物线开口', options: ['向上', '向下', '向左', '向右'], correct: 1, explanation: 'a<0 时二次项为负，开口向下。', difficulty: 1 },
      ],
    },
    {
      id: 'sine-curve', title: '正弦函数的图像', sceneType: 'function-curve',
      chapter: '三角函数', chapterTitle: '三角函数', section: '正弦函数的图像', sectionTitle: '正弦曲线', grade: 10, semester: 1,
      mainline: '正弦曲线为什么是那条平滑的波浪？振幅、周期由谁控制？',
      params: [
        { key: 'A', label: '振幅 A', unit: '无量纲', min: 0.2, max: 3, step: 0.1, default: 1, affects: ['amplitude'], description: '波峰高度' },
        { key: 'omega', label: '角频率 ω', unit: 'rad/s', min: 0.2, max: 4, step: 0.1, default: 1, affects: ['period'], description: '决定周期' },
        { key: 'phase', label: '初相 φ', unit: 'rad', min: -3.14, max: 3.14, step: 0.1, default: 0, affects: ['shiftX'], description: '左右平移' },
      ],
      observables: [
        { key: 'amplitude', label: '振幅', unit: '无量纲', description: '波峰到平衡位置的距离', precision: 3 },
        { key: 'period', label: '周期 T', unit: 'rad', description: '2π/ω', precision: 3 },
        { key: 'shiftX', label: '相位平移', unit: 'rad', description: '-φ/ω', precision: 3 },
      ],
      teachingSteps: [
        { k: '五点作图', t: '取 0、π/2、π、3π/2、2π 五个关键点描出平滑曲线' },
        { k: 'A 与 ω', t: 'A 控制高低，ω 控制疏密（周期 2π/ω）' },
        { k: '相位平移', t: 'φ 让整条曲线左右移动' },
      ],
      questions: [
        { stem: 'y = sin(x) 的周期是', options: ['π', '2π', 'π/2', '4π'], correct: 1, explanation: 'sin 的周期是 2π。', difficulty: 1 },
        { stem: 'y = 2sin(3x) 的振幅与周期分别是', options: ['2, 2π/3', '3, 2π', '2, 2π', '1, 2π/3'], correct: 0, explanation: '振幅 = |A| = 2，周期 = 2π/ω = 2π/3。', difficulty: 2 },
      ],
    },
    {
      id: 'solid-euler-formula', title: '多面体的欧拉公式', sceneType: 'solid-geometry',
      chapter: '立体几何', chapterTitle: '立体几何初步', section: '多面体', sectionTitle: '欧拉公式', grade: 9, semester: 2,
      mainline: '顶点数 V、棱数 E、面数 F 之间藏着什么不变的关系？',
      params: [
        { key: 'faces', label: '面数 F', unit: '个', min: 4, max: 20, step: 1, default: 6, affects: ['vertices', 'edges', 'eulerChar'], description: '多面体的面' },
        { key: 'shape', label: '多面体类型', unit: '开关(0-3)', min: 0, max: 3, step: 1, default: 0, affects: ['vertices', 'edges', 'eulerChar'], description: '0四/1六/2八/3十二面体' },
      ],
      observables: [
        { key: 'vertices', label: '顶点数 V', unit: '个', description: '顶点数量', precision: 0 },
        { key: 'edges', label: '棱数 E', unit: '条', description: '棱的数量', precision: 0 },
        { key: 'eulerChar', label: '欧拉示性数 V-E+F', unit: '无量纲', description: '恒等于 2（凸多面体）', precision: 0 },
      ],
      teachingSteps: [
        { k: '数一数', t: '对立方体数顶点、棱、面：V=8, E=12, F=6' },
        { k: '发现规律', t: 'V - E + F = 8 - 12 + 6 = 2' },
        { k: '验证', t: '换成四面体、八面体，欧拉示性数都是 2' },
      ],
      questions: [
        { stem: '凸多面体的欧拉公式是', options: ['V+E+F=2', 'V-E+F=2', 'V+E-F=2', 'V-E-F=0'], correct: 1, explanation: '凸多面体满足 V - E + F = 2。', difficulty: 2 },
        { stem: '立方体的 V、E、F 分别是', options: ['8,12,6', '6,12,8', '8,6,12', '12,8,6'], correct: 0, explanation: '立方体 8 个顶点、12 条棱、6 个面。', difficulty: 1 },
      ],
    },
    {
      id: 'linear-function', title: '一次函数的图像与性质', sceneType: 'function-curve',
      chapter: '一次函数', chapterTitle: '一次函数', section: '一次函数的图像', sectionTitle: '直线', grade: 8, semester: 1,
      mainline: 'k 和 b 分别把直线怎么"掰"和"抬"？',
      params: [
        { key: 'k', label: '斜率 k', unit: '无量纲', min: -5, max: 5, step: 0.1, default: 1, affects: ['slope', 'monotonic'], description: '倾斜程度' },
        { key: 'b', label: '截距 b', unit: '无量纲', min: -5, max: 5, step: 0.1, default: 0, affects: ['yIntercept'], description: '与 y 轴交点' },
      ],
      observables: [
        { key: 'slope', label: '斜率', unit: '无量纲', description: 'k', precision: 3 },
        { key: 'yIntercept', label: 'y 轴截距', unit: '无量纲', description: 'b', precision: 3 },
        { key: 'monotonic', label: '单调性', unit: '无量纲', description: 'k>0 递增，k<0 递减', precision: 0 },
      ],
      teachingSteps: [
        { k: '两点定线', t: '取 (0,b) 和 (1, k+b) 两点连成直线' },
        { k: 'k 的意义', t: 'k 是倾斜程度，k>0 上坡、k<0 下坡' },
        { k: 'b 的意义', t: 'b 是直线与 y 轴的交点高度' },
      ],
      questions: [
        { stem: 'y = -2x + 3 的图像经过', options: ['一、二、四象限', '一、二、三象限', '二、三、四象限', '一、三、四象限'], correct: 0, explanation: 'k<0 递减、b>0 交 y 轴正半轴，过一、二、四象限。', difficulty: 2 },
        { stem: 'k > 0 时一次函数', options: ['递减', '递增', '恒定', '不确定'], correct: 1, explanation: 'k>0 时 y 随 x 增大而增大。', difficulty: 1 },
      ],
    },
    {
      id: 'pythagorean-theorem', title: '勾股定理', sceneType: 'solid-geometry',
      chapter: '勾股定理', chapterTitle: '勾股定理', section: '勾股定理', sectionTitle: '直角三角形', grade: 8, semester: 1,
      mainline: '直角三角形三边之间有什么确定的数量关系？',
      params: [
        { key: 'a', label: '直角边 a', unit: '单位长', min: 1, max: 10, step: 0.5, default: 3, affects: ['hypotenuse', 'area'], description: '一条直角边' },
        { key: 'b', label: '直角边 b', unit: '单位长', min: 1, max: 10, step: 0.5, default: 4, affects: ['hypotenuse', 'area'], description: '另一条直角边' },
      ],
      observables: [
        { key: 'hypotenuse', label: '斜边 c', unit: '单位长', description: '√(a²+b²)', precision: 3 },
        { key: 'area', label: '面积', unit: '平方单位', description: 'ab/2', precision: 3 },
      ],
      teachingSteps: [
        { k: '猜想', t: '3、4、5 这组数满足 3²+4²=5²' },
        { k: '验证', t: '用面积拼图证明 a²+b²=c²' },
        { k: '应用', t: '已知两边求第三边' },
      ],
      questions: [
        { stem: '直角边为 6 和 8 的直角三角形，斜边为', options: ['10', '12', '14', '9'], correct: 0, explanation: '√(36+64)=√100=10。', difficulty: 1 },
        { stem: '勾股定理的表达式是', options: ['a+b=c', 'a²+b²=c²', 'a²-b²=c²', 'abc'], correct: 1, explanation: '两直角边的平方和等于斜边的平方。', difficulty: 1 },
      ],
    },
    {
      id: 'exponential-growth', title: '指数函数的图像与性质', sceneType: 'function-curve',
      chapter: '指数函数', chapterTitle: '基本初等函数', section: '指数函数', sectionTitle: '指数增长与衰减', grade: 11, semester: 1,
      mainline: '底数大于 1 和小于 1，两条曲线为什么长成镜像？',
      params: [
        { key: 'base', label: '底数 a', unit: '无量纲', min: 0.2, max: 4, step: 0.1, default: 2, affects: ['growth', 'yAtOne'], description: '底数决定增减' },
        { key: 'x', label: '自变量 x', unit: '无量纲', min: -3, max: 3, step: 0.1, default: 1, affects: ['yValue'], description: '取值点' },
      ],
      observables: [
        { key: 'growth', label: '增减性', unit: '无量纲', description: 'a>1 增，0<a<1 减', precision: 0 },
        { key: 'yAtOne', label: 'x=1 时的值', unit: '无量纲', description: 'a', precision: 3 },
        { key: 'yValue', label: 'f(x)', unit: '无量纲', description: 'a^x', precision: 3 },
      ],
      teachingSteps: [
        { k: '定义', t: 'y = aˣ（a>0, a≠1）' },
        { k: '两类图像', t: 'a>1 递增，0<a<1 递减，都过 (0,1)' },
        { k: '应用', t: '增长/衰减模型' },
      ],
      questions: [
        { stem: '指数函数 y = aˣ 恒过定点', options: ['(1,0)', '(0,1)', '(1,1)', '(0,0)'], correct: 1, explanation: 'a⁰=1，恒过 (0,1)。', difficulty: 1 },
        { stem: '0 < a < 1 时 y = aˣ 是', options: ['增函数', '减函数', '常数', '不确定'], correct: 1, explanation: '底数在 (0,1) 时递减。', difficulty: 1 },
      ],
    },
  ],

  chinese: [
    {
      id: 'jingye-si', title: '《静夜思》意象分析', sceneType: 'concept-map',
      chapter: '古代诗歌', chapterTitle: '唐诗', section: '静夜思', sectionTitle: '李白', grade: 7, semester: 1,
      mainline: '一首二十字的小诗，为什么能让人想家？意象是怎么串起来的？',
      params: [
        { key: 'focus', label: '聚焦意象', unit: '开关(0-3)', min: 0, max: 3, step: 1, default: 0, affects: ['connection', 'emotion'], description: '0月光/1霜/2明月/3故乡' },
        { key: 'depth', label: '联想深度', unit: '层', min: 1, max: 4, step: 1, default: 2, affects: ['connection'], description: '意象链展开层数' },
      ],
      observables: [
        { key: 'connection', label: '意象关联强度', unit: '无量纲', description: '意象之间的情感联结', precision: 2 },
        { key: 'emotion', label: '思乡情感值', unit: '无量纲', description: '意象承载的思乡程度', precision: 2 },
      ],
      teachingSteps: [
        { k: '找意象', t: '月光、霜、明月、故乡——四个核心意象' },
        { k: '串情感', t: '月光→疑是霜→望明月→思故乡，一条联想链' },
        { k: '悟主旨', t: '借景抒情，月是思乡的载体' },
      ],
      questions: [
        { stem: '《静夜思》中"疑是地上霜"的"霜"实际指的是', options: ['真的霜', '月光', '雪', '露水'], correct: 1, explanation: '诗人把洒在地上的月光错觉为霜，写出夜之静与心之清冷。', difficulty: 1 },
        { stem: '这首诗表达的核心情感是', options: ['喜悦', '思乡', '壮志', '送别'], correct: 1, explanation: '全诗借明月抒发思乡之情。', difficulty: 1 },
      ],
    },
    {
      id: 'yueyang-lou-structure', title: '《岳阳楼记》篇章结构', sceneType: 'structure-tree',
      chapter: '古代散文', chapterTitle: '宋文', section: '岳阳楼记', sectionTitle: '范仲淹', grade: 9, semester: 1,
      mainline: '这篇散文是怎么从"景"走到"情"再到"志"的？',
      params: [
        { key: 'section', label: '聚焦段落', unit: '开关(0-3)', min: 0, max: 3, step: 1, default: 0, affects: ['structureScore', 'themeValue'], description: '叙事/写景/抒情/言志' },
        { key: 'lens', label: '分析视角', unit: '开关(0-2)', min: 0, max: 2, step: 1, default: 0, affects: ['themeValue'], description: '结构/语言/思想' },
      ],
      observables: [
        { key: 'structureScore', label: '结构完整度', unit: '无量纲', description: '段落间的逻辑衔接', precision: 2 },
        { key: 'themeValue', label: '主旨表达', unit: '无量纲', description: '先忧后乐的思想高度', precision: 2 },
      ],
      teachingSteps: [
        { k: '叙事', t: '开头交代作记缘由' },
        { k: '写景', t: '一阴一晴两幅洞庭图' },
        { k: '言志', t: '由"迁客骚人"之情升到"先忧后乐"之志' },
      ],
      questions: [
        { stem: '"先天下之忧而忧，后天下之乐而乐"表达的是', options: ['个人旷达', '忧国忧民的政治抱负', '山水之乐', '离别之情'], correct: 1, explanation: '这是全文主旨，表达以天下为己任的胸怀。', difficulty: 2 },
        { stem: '文章写景的作用是', options: ['单纯写景', '为下文抒情言志作铺垫', '介绍地理', '记录游记'], correct: 1, explanation: '一阴一晴之景引出两种情，为言志铺垫。', difficulty: 2 },
      ],
    },
    {
      id: 'kong-yi-ji-character', title: '《孔乙己》人物形象', sceneType: 'concept-map',
      chapter: '现代小说', chapterTitle: '鲁迅小说', section: '孔乙己', sectionTitle: '人物分析', grade: 9, semester: 2,
      mainline: '孔乙己的悲剧，是他一个人的错，还是那个社会的病？',
      params: [
        { key: 'trait', label: '聚焦性格', unit: '开关(0-3)', min: 0, max: 3, step: 1, default: 0, affects: ['complexity', 'tragedy'], description: '迂腐/善良/虚荣/可怜' },
        { key: 'perspective', label: '分析层面', unit: '开关(0-2)', min: 0, max: 2, step: 1, default: 0, affects: ['tragedy'], description: '个人/社会/时代' },
      ],
      observables: [
        { key: 'complexity', label: '人物复杂度', unit: '无量纲', description: '性格的多面性', precision: 2 },
        { key: 'tragedy', label: '悲剧根源', unit: '无量纲', description: '个人与社会因素的权重', precision: 2 },
      ],
      teachingSteps: [
        { k: '看外表', t: '长衫、脸色、说话方式' },
        { k: '析性格', t: '迂腐又善良、虚荣又可怜' },
        { k: '挖根源', t: '科举制度与世态炎凉' },
      ],
      questions: [
        { stem: '孔乙己始终不肯脱下长衫，这细节说明', options: ['他怕冷', '他放不下读书人的身份', '衣服是新买的', '店主要求'], correct: 1, explanation: '长衫是读书人身份的象征，他穷困却不肯脱下，写出其虚荣与迂腐。', difficulty: 2 },
        { stem: '造成孔乙己悲剧的根本原因是', options: ['他好吃懒做', '封建科举制度与冷酷社会', '酒客嘲笑', '偶然意外'], correct: 1, explanation: '个人性格是表，制度与社会环境是根。', difficulty: 3 },
      ],
    },
    {
      id: 'cipai-dingfengbo', title: '《定风波》情感脉络', sceneType: 'concept-map',
      chapter: '古代诗词', chapterTitle: '宋词', section: '定风波', sectionTitle: '苏轼', grade: 10, semester: 1,
      mainline: '一场雨，怎么写出"也无风雨也无晴"的旷达？',
      params: [
        { key: 'stage', label: '情感阶段', unit: '开关(0-3)', min: 0, max: 3, step: 1, default: 0, affects: ['mood', 'broadminded'], description: '遇雨/无惧/回望/超脱' },
        { key: 'intensity', label: '情感强度', unit: '无量纲', min: 0, max: 1, step: 0.1, default: 0.5, affects: ['mood'], description: '情感浓淡' },
      ],
      observables: [
        { key: 'mood', label: '情绪值', unit: '无量纲', description: '从狼狈到从容', precision: 2 },
        { key: 'broadminded', label: '旷达度', unit: '无量纲', description: '超然物外的程度', precision: 2 },
      ],
      teachingSteps: [
        { k: '遇雨', t: '途中遇雨，同行皆狼狈' },
        { k: '无惧', t: '"莫听穿林打叶声"，何妨吟啸徐行' },
        { k: '超脱', t: '回首向来萧瑟处，也无风雨也无晴' },
      ],
      questions: [
        { stem: '"也无风雨也无晴"表现了作者', options: ['对天气的观察', '超然旷达的人生态度', '对雨的厌恶', '迷路的不安'], correct: 1, explanation: '表面写天气，实写心境——不为外物所动。', difficulty: 2 },
        { stem: '本词的写作特色是', options: ['直白叙事', '以小见大、寓哲理于生活场景', '华丽铺陈', '用典繁多'], correct: 1, explanation: '从途中遇雨的小事写出人生哲理。', difficulty: 2 },
      ],
    },
    {
      id: 'hongloumeng-wangxifeng', title: '《红楼梦》王熙凤出场', sceneType: 'structure-tree',
      chapter: '古代小说', chapterTitle: '明清小说', section: '林黛玉进贾府', sectionTitle: '王熙凤出场', grade: 10, semester: 2,
      mainline: '未见其人先闻其声——这段出场描写为什么是经典？',
      params: [
        { key: 'layer', label: '描写层次', unit: '开关(0-3)', min: 0, max: 3, step: 1, default: 0, affects: ['vividness', 'status'], description: '声音/外貌/语言/地位' },
        { key: 'angle', label: '赏析角度', unit: '开关(0-2)', min: 0, max: 2, step: 1, default: 0, affects: ['status'], description: '写作手法/人物性格/社会地位' },
      ],
      observables: [
        { key: 'vividness', label: '描写生动度', unit: '无量纲', description: '人物鲜活的程度', precision: 2 },
        { key: 'status', label: '地位显赫度', unit: '无量纲', description: '在贾府的地位', precision: 2 },
      ],
      teachingSteps: [
        { k: '先声夺人', t: '未见其人先闻其声，写出泼辣张扬' },
        { k: '外貌白描', t: '浑身珠光宝气，一双丹凤三角眼' },
        { k: '语言见性格', t: '一席话既讨贾母欢心又拉拢黛玉' },
      ],
      questions: [
        { stem: '王熙凤出场"先声夺人"的描写作用是', options: ['制造混乱', '突出其泼辣张扬与特殊地位', '交代环境', '渲染悲伤'], correct: 1, explanation: '在贾母面前敢放诞无礼，写出她受宠与泼辣。', difficulty: 2 },
      ],
    },
    {
      id: 'wenyan-xu-technique', title: '文言文虚词"之"的用法', sceneType: 'text-cloud',
      chapter: '文言文', chapterTitle: '文言基础', section: '虚词', sectionTitle: '之', grade: 9, semester: 1,
      mainline: '一个"之"字，凭什么在文言文里当这么多词用？',
      params: [
        { key: 'usage', label: '用法类型', unit: '开关(0-3)', min: 0, max: 3, step: 1, default: 0, affects: ['frequency', 'gramRole'], description: '结构助词/代词/动词/音节' },
        { key: 'corpus', label: '语料范围', unit: '开关(0-2)', min: 0, max: 2, step: 1, default: 0, affects: ['frequency'], description: '课内/课外/综合' },
      ],
      observables: [
        { key: 'frequency', label: '出现频率', unit: '次/百字', description: '该用法在语料中的密度', precision: 2 },
        { key: 'gramRole', label: '语法角色权重', unit: '无量纲', description: '该用法的典型程度', precision: 2 },
      ],
      teachingSteps: [
        { k: '结构助词', t: '"水之南"——的' },
        { k: '代词', t: '"学而时习之"——它' },
        { k: '动词与音节', t: '"吾欲之南海"——去；"顷之"——凑音节' },
      ],
      questions: [
        { stem: '"学而时习之"中的"之"是', options: ['结构助词"的"', '代词，指代所学内容', '动词"去"', '音节助词'], correct: 1, explanation: '这里"之"作代词，指代学过的知识。', difficulty: 2 },
        { stem: '"吾欲之南海"中"之"的意思是', options: ['的', '去、往', '它', '这'], correct: 1, explanation: '此处"之"是动词，意为"到……去"。', difficulty: 2 },
      ],
    },
  ],

  english: [
    {
      id: 'present-perfect-tense', title: '现在完成时', sceneType: 'structure-tree',
      chapter: '动词时态', chapterTitle: '时态', section: '现在完成时', sectionTitle: 'Present Perfect', grade: 8, semester: 1,
      mainline: '"已经做过"和"做过但强调现在结果"，英文为什么用两个不同时态？',
      params: [
        { key: 'subject', label: '主语人称', unit: '开关(0-2)', min: 0, max: 2, step: 1, default: 0, affects: ['auxVerb', 'correctness'], description: 'I/He/They' },
        { key: 'verbType', label: '动词类型', unit: '开关(0-2)', min: 0, max: 2, step: 1, default: 0, affects: ['correctness'], description: '规则/不规则/状态' },
      ],
      observables: [
        { key: 'auxVerb', label: '助动词形式', unit: '无量纲', description: 'have/has', precision: 0 },
        { key: 'correctness', label: '结构正确度', unit: '无量纲', description: 'have/has + 过去分词', precision: 2 },
      ],
      teachingSteps: [
        { k: '结构', t: 'have/has + 过去分词' },
        { k: '用法', t: '过去的动作对现在有影响' },
        { k: '时间标志', t: 'already / yet / just / ever / since' },
      ],
      questions: [
        { stem: 'He ___ already ___ his homework.', options: ['has / finished', 'have / finished', 'has / finish', 'is / finishing'], correct: 0, explanation: '第三人称用 has，后面接过去分词 finished。', difficulty: 2 },
        { stem: '现在完成时的结构是', options: ['have/has + 过去分词', 'will + 动词', 'be + doing', 'did + 动词'], correct: 0, explanation: '现在完成时 = have/has + 过去分词。', difficulty: 1 },
      ],
    },
    {
      id: 'passive-voice', title: '被动语态', sceneType: 'structure-tree',
      chapter: '语态', chapterTitle: '语态', section: '被动语态', sectionTitle: 'Passive Voice', grade: 9, semester: 1,
      mainline: '什么时候该把动作的承受者放到句子前面？',
      params: [
        { key: 'tense', label: '时态', unit: '开关(0-3)', min: 0, max: 3, step: 1, default: 0, affects: ['beForm', 'correctness'], description: '一般现在/一般过去/现在完成/将来' },
        { key: 'voice', label: '语态', unit: '开关(0-1)', min: 0, max: 1, step: 1, default: 1, affects: ['correctness'], description: '0主动/1被动' },
      ],
      observables: [
        { key: 'beForm', label: 'be 动词形式', unit: '无量纲', description: '随时态变化的 be', precision: 0 },
        { key: 'correctness', label: '转换正确度', unit: '无量纲', description: 'be + 过去分词', precision: 2 },
      ],
      teachingSteps: [
        { k: '结构', t: 'be + 过去分词（+ by 施动者）' },
        { k: '转换', t: '宾语提前作主语，动词变 be + p.p.' },
        { k: '使用场景', t: '不知道施动者，或强调承受者' },
      ],
      questions: [
        { stem: 'The bridge ___ in 1990.', options: ['was built', 'built', 'is built', 'has built'], correct: 0, explanation: '过去时被动：was + built。', difficulty: 2 },
        { stem: '被动语态的结构是', options: ['be + 过去分词', 'have + 过去分词', 'be + 现在分词', 'do + 动词'], correct: 0, explanation: '被动语态 = be + 过去分词。', difficulty: 1 },
      ],
    },
    {
      id: 'attributive-clause', title: '定语从句', sceneType: 'structure-tree',
      chapter: '从句', chapterTitle: '复合句', section: '定语从句', sectionTitle: 'Attributive Clause', grade: 9, semester: 2,
      mainline: '关系词 that / which / who 到底怎么选？',
      params: [
        { key: 'antecedent', label: '先行词类型', unit: '开关(0-3)', min: 0, max: 3, step: 1, default: 0, affects: ['relPronoun', 'correctness'], description: '人/物/时间/地点' },
        { key: 'role', label: '关系词成分', unit: '开关(0-2)', min: 0, max: 2, step: 1, default: 0, affects: ['correctness'], description: '主语/宾语/所有格' },
      ],
      observables: [
        { key: 'relPronoun', label: '关系词', unit: '无量纲', description: 'who/which/that/whose', precision: 0 },
        { key: 'correctness', label: '从句正确度', unit: '无量纲', description: '关系词选择是否恰当', precision: 2 },
      ],
      teachingSteps: [
        { k: '先行词是人', t: '用 who / whom / that' },
        { k: '先行词是物', t: '用 which / that' },
        { k: '所有格', t: '用 whose' },
      ],
      questions: [
        { stem: 'The man ___ is standing there is my teacher.', options: ['who', 'which', 'whose', 'whom'], correct: 0, explanation: '先行词 the man 是人且作从句主语，用 who。', difficulty: 2 },
        { stem: '先行词是物时定语从句关系词用', options: ['who', 'which/that', 'whose', 'where'], correct: 1, explanation: '物用 which 或 that。', difficulty: 1 },
      ],
    },
    {
      id: 'word-formation-prefix', title: '英语构词法：前缀', sceneType: 'text-cloud',
      chapter: '词汇', chapterTitle: '构词法', section: '前缀', sectionTitle: 'Prefixes', grade: 8, semester: 2,
      mainline: '认识几个前缀，为什么能猜出一大片生词的意思？',
      params: [
        { key: 'prefix', label: '前缀类型', unit: '开关(0-3)', min: 0, max: 3, step: 1, default: 0, affects: ['coverage', 'meaningFlip'], description: 'un-/re-/dis-/pre-' },
        { key: 'root', label: '词根', unit: '开关(0-2)', min: 0, max: 2, step: 1, default: 0, affects: ['coverage'], description: '常见词根' },
      ],
      observables: [
        { key: 'coverage', label: '词汇覆盖率', unit: '%', description: '掌握该前缀可推断的词量', precision: 2 },
        { key: 'meaningFlip', label: '意义反转度', unit: '无量纲', description: '是否改变词义极性', precision: 2 },
      ],
      teachingSteps: [
        { k: 'un- 表否定', t: 'happy→unhappy' },
        { k: 're- 表重复', t: 'write→rewrite' },
        { k: 'dis-/pre-', t: 'agree→disagree；view→preview' },
      ],
      questions: [
        { stem: '"rewrite" 的意思是', options: ['重写', '写错', '不写', '预写'], correct: 0, explanation: 're- 表示"再、又"，rewrite = 重写。', difficulty: 1 },
        { stem: '加前缀 un- 后意义通常', options: ['不变', '相反或否定', '变成复数', '变成动词'], correct: 1, explanation: 'un- 多表否定，如 unhappy。', difficulty: 1 },
      ],
    },
    {
      id: 'if-clause-conditionals', title: 'if 条件状语从句', sceneType: 'structure-tree',
      chapter: '状语从句', chapterTitle: '复合句', section: '条件状语从句', sectionTitle: 'Conditionals', grade: 9, semester: 2,
      mainline: '"如果是真的"和"如果是假想的"，if 从句怎么区分？',
      params: [
        { key: 'conditionalType', label: '条件句类型', unit: '开关(0-2)', min: 0, max: 2, step: 1, default: 0, affects: ['verbForm', 'correctness'], description: '真实/虚拟现在/虚拟过去' },
        { key: 'clause', label: '从句位置', unit: '开关(0-1)', min: 0, max: 1, step: 1, default: 0, affects: ['correctness'], description: 'if 在前/在后' },
      ],
      observables: [
        { key: 'verbForm', label: '动词形式', unit: '无量纲', description: '对应类型的谓语形式', precision: 0 },
        { key: 'correctness', label: '使用正确度', unit: '无量纲', description: '主从句时态搭配', precision: 2 },
      ],
      teachingSteps: [
        { k: '真实条件', t: 'If it rains, I will stay.' },
        { k: '虚拟现在', t: 'If I were you, I would go.' },
        { k: '虚拟过去', t: 'If he had come, he would have seen it.' },
      ],
      questions: [
        { stem: 'If I ___ you, I would study harder.', options: ['am', 'was', 'were', 'be'], correct: 2, explanation: '虚拟语气中 be 统一用 were。', difficulty: 2 },
        { stem: 'If it ___ tomorrow, we will cancel the trip.', options: ['rains', 'will rain', 'rained', 'rain'], correct: 0, explanation: '真实条件句主将从现，从句用一般现在时。', difficulty: 2 },
      ],
    },
    {
      id: 'linking-verbs', title: '系动词', sceneType: 'text-cloud',
      chapter: '动词', chapterTitle: '动词分类', section: '系动词', sectionTitle: 'Linking Verbs', grade: 8, semester: 1,
      mainline: '为什么 be / become / look 后面接的是"表语"而不是宾语？',
      params: [
        { key: 'verb', label: '系动词类型', unit: '开关(0-3)', min: 0, max: 3, step: 1, default: 0, affects: ['predicative', 'correctness'], description: 'be/become/look/sound' },
        { key: 'complement', label: '表语形式', unit: '开关(0-2)', min: 0, max: 2, step: 1, default: 0, affects: ['correctness'], description: '形容词/名词/介词短语' },
      ],
      observables: [
        { key: 'predicative', label: '表语特征', unit: '无量纲', description: '说明主语状态', precision: 2 },
        { key: 'correctness', label: '搭配正确度', unit: '无量纲', description: '系表结构是否正确', precision: 2 },
      ],
      teachingSteps: [
        { k: 'be 动词', t: 'She is a teacher.（名词表语）' },
        { k: '感官系动词', t: 'look / sound / feel + 形容词' },
        { k: '变化系动词', t: 'become / get / turn + 形容词' },
      ],
      questions: [
        { stem: 'The flower ___ sweet.', options: ['smells', 'smell', 'is smelling', 'smelled to'], correct: 0, explanation: 'smell 作系动词，主语第三人称单数用 smells + 形容词。', difficulty: 2 },
        { stem: '系动词后接的成分叫', options: ['宾语', '表语', '定语', '状语'], correct: 1, explanation: '系动词 + 表语，说明主语的状态或特征。', difficulty: 1 },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// 生成 4-JSON
// ---------------------------------------------------------------------------

function pad(n, w) { return String(n).padStart(w, '0'); }
function genId(i) { // 仿现有 uuid 风格的稳定 id
  const h = '0d0d0d06-0f03-420b-8701-070d0d0';
  return `${h}${pad(i, 5)}`;
}

function buildParams(list) {
  return list.map((p) => ({ ...p, isAdvanced: false, description: p.description || `参数「${p.label}」` }));
}

function buildObservables(list) {
  return list.map((o) => ({
    key: o.key, label: o.label, unit: o.unit, description: o.description || o.label,
    precision: o.precision ?? 3, isDerived: true,
  }));
}

function buildTeachingScript(kp, subject) {
  const steps = kp.teachingSteps.map((s, i) => ({
    index: i + 1, step: i + 1, title: s.k, description: s.t, content: s.t, narration: s.t,
    duration: 90, params: {}, targetParams: {}, annotations: [], points: [], ref: '',
    act: { kind: 'orbit', text: '拖动视角观察（滚轮可拉近）' },
  }));
  return {
    simUnitId: kp.id, version: 1, totalEstimatedMinutes: steps.length * 2,
    createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z',
    mainline: kp.mainline,
    chain: kp.teachingSteps.map((s) => ({ k: s.k, t: s.t })),
    steps,
  };
}

function buildQuestions(kp, subject) {
  return kp.questions.map((q, i) => ({
    id: genId(i + 1), type: 'single', stem: q.stem,
    options: q.options.map((c, j) => ({ key: String.fromCharCode(65 + j), content: c })),
    correctAnswer: String.fromCharCode(65 + q.correct), explanation: q.explanation,
    difficulty: q.difficulty, tags: [subject, kp.chapter, String(q.difficulty)],
  }));
}

function buildTextbookRef(kp, subject) {
  const subjectZh = { math: '数学', chinese: '语文', english: '英语' }[subject];
  return {
    publisher: '人教版', grade: kp.grade, semester: kp.semester, subject,
    chapter: kp.chapter, chapterTitle: kp.chapterTitle, section: kp.section, sectionTitle: kp.sectionTitle,
    page: 1, quote: kp.mainline, edition: `人教版·${subjectZh}`, sceneType: kp.sceneType,
  };
}

// ---------------------------------------------------------------------------

function main() {
  const subjects = ['math', 'chinese', 'english'];
  let totalCreated = 0;
  let totalSkipped = 0;

  for (const subject of subjects) {
    const points = KNOWLEDGE_POINTS[subject];
    for (const kp of points) {
      const pointDir = path.join(CONTENT_DIR, kp.id);
      if (fs.existsSync(pointDir)) { totalSkipped++; continue; }
      fs.mkdirSync(pointDir, { recursive: true });

      fs.writeFileSync(path.join(pointDir, 'params.schema.json'), JSON.stringify(buildParams(kp.params), null, 2));
      fs.writeFileSync(path.join(pointDir, 'observables.schema.json'), JSON.stringify(buildObservables(kp.observables), null, 2));
      fs.writeFileSync(path.join(pointDir, 'teaching-script.json'), JSON.stringify(buildTeachingScript(kp, subject), null, 2));
      fs.writeFileSync(path.join(pointDir, 'questions.json'), JSON.stringify(buildQuestions(kp, subject), null, 2));
      fs.writeFileSync(path.join(pointDir, 'textbook-ref.json'), JSON.stringify(buildTextbookRef(kp, subject), null, 2));

      console.log(`✅ ${subject}/${kp.id}: ${kp.title}  [sceneType=${kp.sceneType}]`);
      totalCreated++;
    }
  }
  console.log(`\n🎉 完成！新增 ${totalCreated} 个知识点，跳过 ${totalSkipped} 个`);
}

main();
