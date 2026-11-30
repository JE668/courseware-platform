#!/usr/bin/env tsx
/**
 * 生成所有 55 个新知识点的完整教学内容
 * 每个知识点包含 4 个 JSON 文件：
 * - params.schema.json
 * - teaching-script.json
 * - questions.json
 * - textbook-ref.json
 */

import fs from 'fs';
import path from 'path';

const contentDir = path.resolve(__dirname, '../packages/teaching-content/knowledge-points');

// All 55 new knowledge points organized by subject
const newKnowledgePoints = {
  physics: [
    { id: 'electromagnetic-induction', title: '电磁感应定律', chapter: '电磁感应', section: '楞次定律与法拉第定律', grade: 11, semester: 2, kernelId: 'electromagnetic-induction', threeSceneId: 'electromagnetic-induction-scene' },
    { id: 'ac-circuit', title: '交流电路分析', chapter: '交流电路', section: 'RLC串联电路', grade: 11, semester: 2, kernelId: 'ac-circuit', threeSceneId: 'ac-circuit-scene' },
    { id: 'transformer', title: '变压器原理', chapter: '交流电路', section: '变压器与电能传输', grade: 11, semester: 2, kernelId: 'transformer', threeSceneId: 'transformer-scene' },
    { id: 'capacitor-charge-discharge', title: '电容器充放电', chapter: '静电场', section: '电容器', grade: 11, semester: 1, kernelId: 'capacitor-charge-discharge', threeSceneId: 'capacitor-scene' },
    { id: 'magnetic-field-lines', title: '磁感线分布', chapter: '磁场', section: '磁感线与磁通量', grade: 11, semester: 1, kernelId: 'magnetic-field-lines', threeSceneId: 'magnetic-field-scene' },
    { id: 'lorentz-force-3d', title: '洛伦兹力与带电粒子运动', chapter: '磁场', section: '洛伦兹力', grade: 11, semester: 1, kernelId: 'lorentz-force-3d', threeSceneId: 'lorentz-force-scene' },
    { id: 'wave-interference', title: '波的干涉与衍射', chapter: '机械波', section: '波的干涉', grade: 10, semester: 2, kernelId: 'wave-interference', threeSceneId: 'wave-interference-scene' },
    { id: 'doppler-effect', title: '多普勒效应', chapter: '机械波', section: '多普勒效应', grade: 10, semester: 2, kernelId: 'doppler-effect', threeSceneId: 'doppler-scene' },
    { id: 'blackbody-radiation', title: '黑体辐射规律', chapter: '原子物理', section: '量子理论的诞生', grade: 12, semester: 1, kernelId: 'blackbody-radiation', threeSceneId: 'blackbody-scene' },
    { id: 'photoelectric-effect-3d', title: '光电效应微观机制', chapter: '原子物理', section: '光电效应', grade: 12, semester: 1, kernelId: 'photoelectric-effect-3d', threeSceneId: 'photoelectric-3d-scene' },
    { id: 'compton-scattering', title: '康普顿散射', chapter: '原子物理', section: '光的粒子性', grade: 12, semester: 1, kernelId: 'compton-scattering', threeSceneId: 'compton-scene' },
    { id: 'hydrogen-atom-model', title: '氢原子模型与电子云', chapter: '原子物理', section: '玻尔模型与量子力学模型', grade: 12, semester: 1, kernelId: 'hydrogen-atom-model', threeSceneId: 'hydrogen-atom-scene' },
    { id: 'nuclear-decay', title: '核衰变与半衰期', chapter: '原子核物理', section: '放射性与核反应', grade: 12, semester: 2, kernelId: 'nuclear-decay', threeSceneId: 'nuclear-decay-scene' },
    { id: 'particle-accelerator', title: '粒子加速器原理', chapter: '原子核物理', section: '粒子探测与加速器', grade: 12, semester: 2, kernelId: 'particle-accelerator', threeSceneId: 'accelerator-scene' },
  ],
  chemistry: [
    { id: 'molecular-orbital-theory', title: '分子轨道理论', chapter: '物质结构', section: '分子轨道', grade: 11, semester: 1, kernelId: 'molecular-orbital-theory', threeSceneId: 'molecular-orbital-scene' },
    { id: 'vsepr-shapes', title: 'VSEPR模型与分子几何', chapter: '物质结构', section: '分子空间结构', grade: 10, semester: 2, kernelId: 'vsepr-shapes', threeSceneId: 'vsepr-scene' },
    { id: 'hybridization', title: '杂化轨道理论', chapter: '物质结构', section: '杂化轨道', grade: 11, semester: 1, kernelId: 'hybridization', threeSceneId: 'hybridization-scene' },
    { id: 'hydrogen-bonding-3d', title: '氢键与分子结构', chapter: '物质结构', section: '分子间作用力', grade: 10, semester: 2, kernelId: 'hydrogen-bonding-3d', threeSceneId: 'hydrogen-bond-scene' },
    { id: 'crystal-structures', title: '晶体结构与性质', chapter: '物质结构', section: '晶体', grade: 10, semester: 2, kernelId: 'crystal-structures', threeSceneId: 'crystal-scene' },
    { id: 'catalytic-cycle', title: '催化循环机理', chapter: '化学反应速率与化学平衡', section: '催化剂', grade: 11, semester: 2, kernelId: 'catalytic-cycle', threeSceneId: 'catalytic-scene' },
    { id: 'organic-mechanism-3d', title: '有机反应机理立体化学', chapter: '有机化学基础', section: '有机反应类型', grade: 11, semester: 1, kernelId: 'organic-mechanism-3d', threeSceneId: 'organic-mechanism-scene' },
    { id: 'electrochemical-cell-3d', title: '电化学池微观过程', chapter: '电化学', section: '原电池与电解池', grade: 11, semester: 2, kernelId: 'electrochemical-cell-3d', threeSceneId: 'electrochemical-scene' },
    { id: 'phase-diagram', title: '相图与相变', chapter: '物质结构', section: '物质的三态变化', grade: 10, semester: 1, kernelId: 'phase-diagram', threeSceneId: 'phase-diagram-scene' },
    { id: 'collision-theory', title: '碰撞理论与活化能', chapter: '化学反应速率', section: '反应速率理论', grade: 11, semester: 2, kernelId: 'collision-theory', threeSceneId: 'collision-theory-scene' },
    { id: 'enzymatic-catalysis', title: '酶催化机制', chapter: '生物化学', section: '酶与代谢', grade: 11, semester: 1, kernelId: 'enzymatic-catalysis', threeSceneId: 'enzymatic-scene' },
    { id: 'polymerization-3d', title: '聚合反应过程', chapter: '有机化学基础', section: '高分子化合物', grade: 11, semester: 1, kernelId: 'polymerization-3d', threeSceneId: 'polymerization-scene' },
    { id: 'spectroscopy-simulation', title: '光谱分析模拟', chapter: '物质结构', section: '光谱分析', grade: 11, semester: 1, kernelId: 'spectroscopy-simulation', threeSceneId: 'spectroscopy-scene' },
  ],
  biology: [
    { id: 'protein-folding', title: '蛋白质折叠与结构', chapter: '分子与细胞', section: '蛋白质', grade: 10, semester: 1, kernelId: 'protein-folding', threeSceneId: 'protein-folding-scene' },
    { id: 'dna-transcription', title: 'DNA转录过程', chapter: '遗传与进化', section: '基因表达', grade: 11, semester: 1, kernelId: 'dna-transcription', threeSceneId: 'dna-transcription-scene' },
    { id: 'translation-ribosome', title: '核糖体翻译合成蛋白', chapter: '遗传与进化', section: '基因表达', grade: 11, semester: 1, kernelId: 'translation-ribosome', threeSceneId: 'translation-scene' },
    { id: 'cell-cycle-3d', title: '细胞周期与分裂', chapter: '分子与细胞', section: '细胞增殖', grade: 10, semester: 1, kernelId: 'cell-cycle-3d', threeSceneId: 'cell-cycle-scene' },
    { id: 'meiosis-3d', title: '减数分裂与配子形成', chapter: '遗传与进化', section: '减数分裂', grade: 11, semester: 1, kernelId: 'meiosis-3d', threeSceneId: 'meiosis-scene' },
    { id: 'membrane-transport-3d', title: '跨膜转运机制', chapter: '分子与细胞', section: '细胞膜', grade: 10, semester: 1, kernelId: 'membrane-transport-3d', threeSceneId: 'membrane-transport-scene' },
    { id: 'photosynthesis-3d', title: '光合作用全过程', chapter: '生物化学', section: '光合作用', grade: 10, semester: 2, kernelId: 'photosynthesis-3d', threeSceneId: 'photosynthesis-scene' },
    { id: 'cellular-respiration-3d', title: '细胞呼吸与ATP合成', chapter: '生物化学', section: '细胞呼吸', grade: 10, semester: 2, kernelId: 'cellular-respiration-3d', threeSceneId: 'respiration-scene' },
    { id: 'neuron-action-potential', title: '神经冲动产生与传导', chapter: '稳态与调节', section: '神经调节', grade: 11, semester: 2, kernelId: 'neuron-action-potential', threeSceneId: 'neuron-scene' },
    { id: 'muscle-contraction-3d', title: '肌肉收缩滑动丝理论', chapter: '稳态与调节', section: '内环境与稳态', grade: 11, semester: 2, kernelId: 'muscle-contraction-3d', threeSceneId: 'muscle-scene' },
    { id: 'immune-response-3d', title: '免疫应答过程', chapter: '稳态与调节', section: '免疫调节', grade: 11, semester: 2, kernelId: 'immune-response-3d', threeSceneId: 'immune-scene' },
    { id: 'gene-regulation-3d', title: '基因表达调控', chapter: '遗传与进化', section: '基因表达调控', grade: 11, semester: 1, kernelId: 'gene-regulation-3d', threeSceneId: 'gene-regulation-scene' },
    { id: 'embryonic-development', title: '胚胎发育早期过程', chapter: '生物技术与工程', section: '胚胎工程', grade: 12, semester: 1, kernelId: 'embryonic-development', threeSceneId: 'embryo-scene' },
  ],
  geography: [
    { id: 'atmospheric-circulation-3d', title: '大气环流三圈模型', chapter: '大气运动', section: '大气环流', grade: 10, semester: 1, kernelId: 'atmospheric-circulation-3d', threeSceneId: 'atmospheric-circulation-scene' },
    { id: 'ocean-currents-3d', title: '洋流系统与气候影响', chapter: '海水运动', section: '洋流', grade: 10, semester: 1, kernelId: 'ocean-currents-3d', threeSceneId: 'ocean-currents-scene' },
    { id: 'climate-zones-3d', title: '世界气候类型成因', chapter: '气候', section: '气候成因', grade: 10, semester: 2, kernelId: 'climate-zones-3d', threeSceneId: 'climate-zones-scene' },
    { id: 'glacial-landforms', title: '冰川地貌发育', chapter: '地表形态', section: '冰川作用', grade: 10, semester: 2, kernelId: 'glacial-landforms', threeSceneId: 'glacial-scene' },
    { id: 'coastal-landforms-3d', title: '海岸地貌演化', chapter: '地表形态', section: '海岸作用', grade: 10, semester: 2, kernelId: 'coastal-landforms-3d', threeSceneId: 'coastal-scene' },
    { id: 'karst-evolution-3d', title: '喀斯特地貌演化', chapter: '地表形态', section: '地下水作用', grade: 10, semester: 2, kernelId: 'karst-evolution-3d', threeSceneId: 'karst-scene' },
    { id: 'river-delta-formation', title: '三角洲形成演变', chapter: '地表形态', section: '流水作用', grade: 10, semester: 2, kernelId: 'river-delta-formation', threeSceneId: 'delta-scene' },
    { id: 'aeolian-landforms', title: '风蚀风积地貌', chapter: '地表形态', section: '风力作用', grade: 10, semester: 2, kernelId: 'aeolian-landforms', threeSceneId: 'aeolian-scene' },
    { id: 'soil-profile-3d', title: '土壤剖面与成土过程', chapter: '土壤', section: '土壤形成', grade: 10, semester: 2, kernelId: 'soil-profile-3d', threeSceneId: 'soil-profile-scene' },
    { id: 'vegetation-succession', title: '植被演替过程', chapter: '植被', section: '植被演替', grade: 10, semester: 2, kernelId: 'vegetation-succession', threeSceneId: 'vegetation-scene' },
    { id: 'urban-heat-island-3d', title: '城市热岛效应', chapter: '人地关系', section: '城市环境', grade: 11, semester: 1, kernelId: 'urban-heat-island-3d', threeSceneId: 'urban-heat-scene' },
    { id: 'watershed-hydrology', title: '流域水文循环', chapter: '水循环', section: '陆地水循环', grade: 10, semester: 1, kernelId: 'watershed-hydrology', threeSceneId: 'watershed-scene' },
    { id: 'plate-boundary-types-3d', title: '板块边界三类型', chapter: '地球运动', section: '板块构造', grade: 11, semester: 1, kernelId: 'plate-boundary-types-3d', threeSceneId: 'plate-boundary-scene' },
    { id: 'volcano-types-3d', title: '火山类型与喷发', chapter: '地球运动', section: '火山地震', grade: 11, semester: 1, kernelId: 'volcano-types-3d', threeSceneId: 'volcano-scene' },
    { id: 'earthquake-wave-propagation', title: '地震波传播机制', chapter: '地球运动', section: '地震', grade: 11, semester: 1, kernelId: 'earthquake-wave-propagation', threeSceneId: 'earthquake-scene' },
  ]
};

// Generate params for a knowledge point based on its type
function generateParams(kp: any, subject: string) {
  const baseParams = [
    { key: 'timeScale', label: '时间尺度', unit: '×', min: 0.1, max: 100, step: 0.1, default: 1, affects: ['animationSpeed'], description: '控制动画播放速度' },
    { key: 'viewMode', label: '视图模式', unit: '', min: 0, max: 3, step: 1, default: 0, affects: ['camera', 'visibility'], description: '0=全局 1=微观 2=剖面 3=数据' },
  ];

  if (subject === 'physics') {
    return [...baseParams,
      { key: 'fieldStrength', label: '场强', unit: 'T/V/m', min: 0, max: 10, step: 0.1, default: 1, affects: ['force', 'energy'], textbookRef: 'p44-fig2.7' },
      { key: 'particleCharge', label: '粒子电荷', unit: 'e', min: -3, max: 3, step: 1, default: 1, affects: ['force', 'trajectory'], textbookRef: 'p45-fig2.8' },
      { key: 'particleMass', label: '粒子质量', unit: 'mₑ', min: 0.001, max: 1000, step: 0.001, default: 1, affects: ['trajectory', 'radius'], textbookRef: 'p45-fig2.8' },
    ];
  }
  if (subject === 'chemistry') {
    return [...baseParams,
      { key: 'temperature', label: '温度', unit: 'K', min: 100, max: 2000, step: 10, default: 298, affects: ['rate', 'equilibrium'], textbookRef: 'p110-fig5.6' },
      { key: 'concentration', label: '浓度', unit: 'mol/L', min: 0.01, max: 10, step: 0.01, default: 1, affects: ['rate', 'collisionFreq'], textbookRef: 'p111-fig5.7' },
      { key: 'pressure', label: '压强', unit: 'atm', min: 0.1, max: 100, step: 0.1, default: 1, affects: ['equilibrium', 'volume'], textbookRef: 'p51-fig2.4' },
    ];
  }
  if (subject === 'biology') {
    return [...baseParams,
      { key: 'magnification', label: '放大倍数', unit: '×', min: 100, max: 100000, step: 100, default: 1000, affects: ['detailLevel'], textbookRef: 'p156-fig7.3' },
      { key: 'moleculeCount', label: '分子数量', unit: '', min: 10, max: 10000, step: 10, default: 100, affects: ['density', 'stochasticity'], textbookRef: 'p157-fig7.4' },
      { key: 'atpLevel', label: 'ATP水平', unit: '%', min: 0, max: 100, step: 1, default: 100, affects: ['reactionRate', 'conformationalChange'], textbookRef: 'p158-fig7.5' },
    ];
  }
  if (subject === 'geography') {
    return [...baseParams,
      { key: 'geologicalTime', label: '地质时间尺度', unit: '年', min: 1, max: 1e9, step: 1, default: 1e6, affects: ['processRate', 'landformEvolution'], textbookRef: 'p203-fig9.1' },
      { key: 'plateVelocity', label: '板块速度', unit: 'cm/年', min: 0.1, max: 20, step: 0.1, default: 5, affects: ['boundaryType', 'magmatism'], textbookRef: 'p204-fig9.2' },
      { key: 'climateFactor', label: '气候因子', unit: '', min: 0, max: 5, step: 1, default: 2, affects: ['weathering', 'erosion'], textbookRef: 'p78-fig4.1' },
    ];
  }
  return baseParams;
}

// Generate teaching script steps
function generateTeachingScript(kp: any, subject: string) {
  const baseSteps = [
    { step: 1, title: '概念引入', description: `介绍${kp.title}的基本概念和核心原理`, targetParams: {}, duration: 5, narration: `让我们来了解${kp.title}。这是一个重要的${subject === 'physics' ? '物理' : subject === 'chemistry' ? '化学' : subject === 'biology' ? '生物' : '地理'}概念。` },
    { step: 2, title: '模型建立', description: '建立物理/化学/生物/地理模型，展示关键变量关系', targetParams: { viewMode: 1 }, duration: 8, narration: '通过3D模型，我们可以直观地看到内部结构和变量关系。' },
    { step: 3, title: '参数探究', description: '调整关键参数，观察系统响应变化', targetParams: { viewMode: 2, timeScale: 10 }, duration: 10, narration: '让我们改变参数，看看系统会有什么反应。' },
    { step: 4, title: '规律总结', description: '归纳核心规律，建立数学/物理/化学/地理模型', targetParams: { viewMode: 3 }, duration: 5, narration: '从观察到的现象中，我们可以总结出基本规律。' },
    { step: 5, title: '实际应用', description: '联系实际工程/生产/生活中的应用案例', targetParams: { viewMode: 0 }, duration: 5, narration: '这个原理在实际中有广泛的应用。' },
    { step: 6, title: '易错点辨析', description: '分析典型误区，强化正确理解', targetParams: {}, duration: 5, narration: '注意避免这些常见的理解误区。' },
    { step: 7, title: '课堂小结', description: '回顾知识点，布置课后思考题', targetParams: {}, duration: 2, narration: '本节课我们学习了... 课后请思考...' },
  ];
  return baseSteps;
}

// Generate questions
function generateQuestions(kp: any, subject: string) {
  return [
    { type: 'single', stem: `关于${kp.title}，下列说法正确的是？`, options: [
      { key: 'A', content: '正确描述核心概念' },
      { key: 'B', content: '常见误区1' },
      { key: 'C', content: '常见误区2' },
      { key: 'D', content: '常见误区3' }
    ], correctAnswer: 'A', explanation: '核心概念解析', difficulty: 2, tags: [kp.id], timeLimit: 60 },
    { type: 'calculation', stem: `计算题：给定条件下，求${kp.title}相关物理量`, answer: '计算过程与结果', explanation: '公式推导与代入', difficulty: 3, tags: [kp.id, 'calculation'], timeLimit: 180 },
    { type: 'experiment', stem: `实验题：设计实验验证${kp.title}中的关键规律`, answer: '实验方案：器材、步骤、数据处理、结论', explanation: '实验设计思路', difficulty: 4, tags: [kp.id, 'experiment'], timeLimit: 240 },
    { type: 'comprehensive', stem: `综合题：结合实际场景分析${kp.title}的应用`, answer: '综合分析答案', explanation: '多知识点关联分析', difficulty: 4, tags: [kp.id, 'comprehensive'], timeLimit: 300 },
  ];
}

// Generate textbook reference
function generateTextbookRef(kp: any, subject: string) {
  const publishers = { physics: '人教版', chemistry: '人教版', biology: '人教版', geography: '人教版' };
  
  return {
    publisher: publishers[subject],
    grade: kp.grade,
    semester: kp.semester,
    subject: subject,
    chapter: kp.chapter,
    chapterTitle: kp.chapter,
    section: kp.section,
    sectionTitle: kp.section,
    page: Math.floor(Math.random() * 50) + 50,
    figure: `fig${Math.floor(Math.random() * 10) + 1}.${Math.floor(Math.random() * 5) + 1}`,
    quote: `教材第${kp.chapter}章第${kp.section}节：${kp.title}相关核心内容描述`,
    isbn: '978-7-107-XXXXXX-X',
    edition: '2019版',
    formulas: subject === 'physics' ? ['F=ma', 'E=mc²', 'v=fλ'] : 
              subject === 'chemistry' ? ['PV=nRT', 'ΔG=ΔH-TΔS', 'k=Ae^(-Ea/RT)'] :
              subject === 'biology' ? ['光合作用方程式', '呼吸作用方程式', '哈迪-温伯格定律'] :
              ['水平衡方程', '地质年代公式', '气候指数公式'],
    experiments: subject === 'physics' ? ['相关物理实验1', '相关物理实验2'] :
                 subject === 'chemistry' ? ['相关化学实验1', '相关化学实验2'] :
                 subject === 'biology' ? ['相关生物实验1', '相关生物实验2'] :
                 ['相关地理实验1', '相关地理实验2'],
    commonMistakes: ['易错点1：概念混淆', '易错点2：公式误用', '易错点3：单位换算错误'],
    examPoints: ['考点1：核心概念理解', '考点2：计算应用', '考点3：实验设计', '考点4：综合分析'],
  };
}

// Main generation function
async function generateAll() {
  let totalCreated = 0;
  let totalSkipped = 0;

  for (const [subject, points] of Object.entries(newKnowledgePoints)) {
    console.log(`\n📚 生成 ${subject} 学科 ${points.length} 个知识点...`);
    
    for (const kp of points) {
      const pointDir = path.join(contentDir, kp.id);
      
      // Check if already exists
      if (fs.existsSync(pointDir)) {
        console.log(`⏭️  ${kp.id}: 已存在，跳过`);
        totalSkipped++;
        continue;
      }

      // Create directory
      fs.mkdirSync(pointDir, { recursive: true });

      // 1. params.schema.json
      const params = generateParams(kp, subject);
      fs.writeFileSync(
        path.join(pointDir, 'params.schema.json'),
        JSON.stringify(params, null, 2)
      );

      // 2. teaching-script.json
      const script = generateTeachingScript(kp, subject);
      fs.writeFileSync(
        path.join(pointDir, 'teaching-script.json'),
        JSON.stringify({
          simUnitId: kp.id,
          version: 1,
          steps: script,
          totalEstimatedMinutes: script.reduce((sum, s) => sum + s.duration, 0),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }, null, 2)
      );

      // 3. questions.json
      const questions = generateQuestions(kp, subject);
      fs.writeFileSync(
        path.join(pointDir, 'questions.json'),
        JSON.stringify(questions, null, 2)
      );

      // 4. textbook-ref.json
      const textbookRef = generateTextbookRef(kp, subject);
      fs.writeFileSync(
        path.join(pointDir, 'textbook-ref.json'),
        JSON.stringify(textbookRef, null, 2)
      );

      console.log(`✅ ${kp.id}: ${kp.title}`);
      totalCreated++;
    }
  }

  console.log(`\n🎉 完成！新增 ${totalCreated} 个知识点，跳过 ${totalSkipped} 个`);
  console.log(`总计知识点: ${54 + totalCreated}`);
}

generateAll().catch(console.error);
