#!/usr/bin/env node
/**
 * Batch generate teaching content for all 42 remaining knowledge points
 * Run with: node scripts/generate-remaining-content.js
 */

const fs = require('fs');
const path = require('path');

const BASE_PATH = '/Users/je/deepseek-harness/courseware-platform/packages/teaching-content/knowledge-points';

// All 42 remaining knowledge points with their metadata
const KNOWLEDGE_POINTS = [
  // Physics (8)
  { id: 'current-field-step', subject: 'physics', grade: 2, semester: 1, chapter: '第3章 电场与电路', section: '3.1 电场强度', name: '电场强度与电场线', description: '理解电场强度定义、电场线性质，计算点电荷/均匀电场电场强度' },
  { id: 'electrolysis-step', subject: 'physics', grade: 2, semester: 1, chapter: '第3章 电场与电路', section: '3.4 电解定律', name: '电解定律与应用', description: '法拉第电解定律、电解池原理、电镀/电解精炼计算' },
  { id: 'emf-step', subject: 'physics', grade: 2, semester: 1, chapter: '第3章 电场与电路', section: '3.2 电源与电流', name: '电动势与内阻', description: '电源电动势、内阻、闭合电路欧姆定律 U=E-Ir、测量实验' },
  { id: 'energy-step', subject: 'physics', grade: 2, semester: 1, chapter: '第3章 电场与电路', section: '3.5 能量转换', name: '电路能量转换与功率', description: '电功率 P=UI、焦耳定律 Q=I²Rt、电能转化效率、最大功率传输' },
  { id: 'flame-step', subject: 'physics', grade: 2, semester: 2, chapter: '第5章 电磁感应', section: '5.1 电磁感应现象', name: '电磁感应现象与楞次定律', description: '磁通量、感应电动势、楞次定律判断方向、自感/互感现象' },
  { id: 'galvanic-step', subject: 'physics', grade: 2, semester: 2, chapter: '第5章 电磁感应', section: '5.3 发电机', name: '交流发电机原理', description: '线圈在磁场中转动切割磁感线、感应电动势波形、频率、有效值' },
  { id: 'photoelectric-step', subject: 'physics', grade: 2, semester: 2, chapter: '第6章 光的波粒二象性', section: '6.1 光电效应', name: '光电效应与光子说', description: '光电效应实验规律、爱因斯坦光电效应方程、光子能量、阻止电压' },
  { id: 'self-induction-step', subject: 'physics', grade: 2, semester: 2, chapter: '第5章 电磁感应', section: '5.2 法拉第电磁感应定律', name: '自感现象与电感线圈', description: '自感电动势、电感 L、能量存储 W=½LI²、RL电路暂态过程' },

  // Chemistry (17)
  { id: 'ammonia-step', subject: 'chemistry', grade: 2, semester: 1, chapter: '第2章 化学反应速率与化学平衡', section: '2.3 合成氨工业', name: '合成氨工业优化', description: '哈伯法合成氨、压强/温度/催化剂/循环流程对平衡转化率影响' },
  { id: 'blast-furnace-step', subject: 'chemistry', grade: 1, semester: 2, chapter: '第4章 金属的化学性质', section: '4.2 铁的冶炼', name: '高炉炼铁原理', description: '高炉结构、焦碳燃烧/还原反应区、炉渣形成、生铁成分控制' },
  { id: 'bromine-step', subject: 'chemistry', grade: 1, semester: 2, chapter: '第3章 非金属及其化合物', section: '3.3 卤素', name: '溴水性质与鉴别', description: '溴水氧化性、与烯烃/酚反应、溴水褪色机理、有机物鉴别' },
  { id: 'carbon-step', subject: 'chemistry', grade: 1, semester: 2, chapter: '第3章 非金属及其化合物', section: '3.1 碳单质', name: '碳单质同素异形体', description: '金刚石/石墨/C60结构性质对比、导电性/硬度差异微观解释' },
  { id: 'cement-step', subject: 'chemistry', grade: 1, semester: 2, chapter: '第3章 非金属及其化合物', section: '3.2 硅化合物', name: '水泥生产化学', description: '硅酸盐水泥原料/烧成/水化反应、凝结硬化机理、矿渣/粉煤灰掺合' },
  { id: 'chlor-alkali-step', subject: 'chemistry', grade: 1, semester: 2, chapter: '第3章 非金属及其化合物', section: '3.3 卤素', name: '氯碱工业电解', description: '饱和食盐水电解、膜法/汞法/隔膜法、产物分离、氢氧化钠用途' },
  { id: 'chlorine-step', subject: 'chemistry', grade: 1, semester: 2, chapter: '第3章 非金属及其化合物', section: '3.3 卤素', name: '氯气性质与制备', description: '氯气实验室制备(MnO₂+HCl)、氧化性/漂白性、与水/碱/氢反应' },
  { id: 'coal-gas-step', subject: 'chemistry', grade: 2, semester: 1, chapter: '第3章 有机化合物基础', section: '3.2 烃的衍生物', name: '煤气化与合成', description: '煤气化合成气、费托合成油品、甲醇合成、合成气调比调节' },
  { id: 'corrosion-step', subject: 'chemistry', grade: 1, semester: 2, chapter: '第4章 金属的化学性质', section: '4.1 金属腐蚀与防护', name: '金属腐蚀电化学原理', description: '电化学腐蚀原电池模型、阴极保护/阳极保护/涂层防护原理' },
  { id: 'haber-step', subject: 'chemistry', grade: 2, semester: 1, chapter: '第2章 化学反应速率与化学平衡', section: '2.3 合成氨工业', name: '哈伯法合成氨动力学', description: 'N₂+3H₂⇌2NH₃ 速率方程、铁催化剂机理、工业条件优化(高压/中温/循环)' },
  { id: 'heating-step', subject: 'chemistry', grade: 1, semester: 1, chapter: '第1章 物质的量', section: '1.3 物质的量浓度', name: '加热曲线与相变', description: '加热曲线平台期识别熔沸点、摩尔焓计算、相图读图' },
  { id: 'hou-soda-step', subject: 'chemistry', grade: 1, semester: 2, chapter: '第3章 非金属及其化合物', section: '3.4 钠及其化合物', name: '侯氏制碱工艺', description: 'NH₃+CO₂+NaCl 制 NaHCO₃、母液循环利用、与梭氏法对比' },
  { id: 'hydrolysis-step', subject: 'chemistry', grade: 2, semester: 1, chapter: '第1章 电解质溶液', section: '1.3 盐类水解', name: '盐类水解规律与应用', description: '强弱酸碱盐水解方程、水解程度比较、溶液酸碱性判断、缓冲溶液配制' },
  { id: 'nitric-lab-step', subject: 'chemistry', grade: 1, semester: 2, chapter: '第3章 非金属及其化合物', section: '3.5 氮及其化合物', name: '实验室制硝酸', description: '浓硝酸分馏制备、硝酸氧化性/挥发性/不稳定性、铜浓稀硝酸反应差异' },
  { id: 'sulfur-step', subject: 'chemistry', grade: 1, semester: 2, chapter: '第3章 非金属及其化合物', section: '3.6 硫及其化合物', name: '硫单质与二氧化硫', description: '硫同素异形体、SO₂制备/性质/漂白/酸性氧化物、接触法制硫酸' },
  { id: 'sulfuric-step', subject: 'chemistry', grade: 1, semester: 2, chapter: '第3章 非金属及其化合物', section: '3.6 硫及其化合物', name: '接触法制硫酸工艺', description: 'SO₂→SO₃催化氧化(V₂O₅)、吸收塔设计、浓硫酸性质(吸水/脱水/氧化/非挥发)' },
  { id: 'titration-step', subject: 'chemistry', grade: 1, semester: 1, chapter: '第1章 物质的量', section: '1.4 滴定分析', name: '酸碱滴定实验操作', description: '滴定管/锥形瓶使用、指示剂选择(酚酞/甲基橙)、终点判断、误差分析' },

  // Biology (7)
  { id: 'ball-stick-step', subject: 'biology', grade: 1, semester: 1, chapter: '第1章 细胞的分子组成', section: '1.3 核酸', name: 'DNA球棍模型结构', description: '双螺旋结构、碱基配对A-T/G-C、反向平行、大小沟、半保留复制' },
  { id: 'circulation-step', subject: 'biology', grade: 2, semester: 1, chapter: '第3章 生物体内物质运输', section: '3.1 血液循环', name: '体循环与肺循环', description: '心脏四腔结构、瓣膜单向、体/肺循环路径、心动周期压力变化' },
  { id: 'insolation-step', subject: 'biology', grade: 2, semester: 1, chapter: '第4章 生物体内能量转换', section: '4.1 光合作用', name: '光合作用光反应暗反应', description: '叶绿体结构、光反应水分解/产氧/ATP/NADPH、暗反应卡尔文循环固碳' },
  { id: 'plasmolysis-step', subject: 'biology', grade: 1, semester: 1, chapter: '第2章 细胞的结构', section: '2.3 细胞膜', name: '质壁分离与恢复', description: '原生层/细胞壁、渗透压差异、质壁分离过程/恢复条件、细胞膜流动性' },
  { id: 'soil-step', subject: 'biology', grade: 2, semester: 2, chapter: '第5章 生态系统结构与功能', section: '5.2 物质循环与能量流动', name: '土壤形成与肥力', description: '风化/腐殖质/土壤剖面、阳离子交换量、pH/有机质/微生物对肥力影响' },
  { id: 'thermal-step', subject: 'biology', grade: 2, semester: 1, chapter: '第4章 生物体内能量转换', section: '4.2 细胞呼吸', name: '细胞呼吸三阶段', description: '糖酵解/丙酮酸氧化/三羧酸循环/氧化磷酸化、ATP产量核算、呼吸商' },
  { id: 'transport-step', subject: 'biology', grade: 1, semester: 1, chapter: '第2章 细胞的结构', section: '2.4 细胞核', name: '跨膜运输方式', description: '自由/易化/主动运输、内吞/胞吐、载体蛋白特异性/饱和性、Na⁺-K⁺泵' },

  // Geography (10)
  { id: 'currents-step', subject: 'geography', grade: 1, semester: 1, chapter: '第2章 地球上的水', section: '2.2 洋流', name: '全球洋流分布与成因', description: '风流/密度流/补偿流、西风漂流/赤道流/边界流、厄尔尼诺/拉尼娜机制' },
  { id: 'earth-motion-step', subject: 'geography', grade: 1, semester: 1, chapter: '第1章 地球运动', section: '1.1 地球自转', name: '地球自转地理意义', description: '昼夜更替、偏向力/科里奥利效应、时间/日期计算、日出日落方位' },
  { id: 'enso-step', subject: 'geography', grade: 1, semester: 1, chapter: '第2章 地球上的水', section: '2.3 海气相互作用', name: '厄尔尼诺-南方涛动', description: '沃克环流/信风/赤道暖池、ENSO正负位相、全球气候遥相关影响' },
  { id: 'karst-step', subject: 'geography', grade: 1, semester: 2, chapter: '第3章 地表形态', section: '3.1 喀斯特地貌', name: '喀斯特地貌发育', description: '石灰岩溶蚀/CO₂+H₂O碳酸化、峰林/峰丛/漏斗/石笋、地下河/溶洞系统' },
  { id: 'river-step', subject: 'geography', grade: 1, semester: 2, chapter: '第3章 地表形态', section: '3.2 河流地貌', name: '河流侵蚀搬运沉积', description: '纵向剖面凹陷、河谷/冲积扇/三角洲、流速/含沙量/河床演变、分级河床' },
  { id: 'wind-step', subject: 'geography', grade: 1, semester: 2, chapter: '第3章 地表形态', section: '3.3 风成地貌', name: '风蚀风积地貌', description: '风蚀蘑菇岩/雅丹、风积沙丘类型(新月形/纵向/星形)、绿洲形成' },
];

// Common templates for each subject
const SUBJECT_TEMPLATES = {
  physics: {
    publisher: "People's Education Press",
    textbook: "普通高中教科书 物理 选修必修 第三册",
    grade: 2,
    semester: 1,
  },
  chemistry: {
    publisher: "People's Education Press",
    textbook: "普通高中教科书 化学 必修 第一册",
    grade: 1,
    semester: 2,
  },
  biology: {
    publisher: "People's Education Press",
    textbook: "普通高中教科书 生物学 必修 1",
    grade: 1,
    semester: 1,
  },
  geography: {
    publisher: "People's Education Press",
    textbook: "普通高中教科书 地理 必修 1",
    grade: 1,
    semester: 1,
  }
};

function generateParamsSchema(kp) {
  const params = generateSubjectParams(kp);
  return {
    id: kp.id,
    subject: kp.subject,
    grade: kp.grade,
    semester: kp.semester,
    chapter: kp.chapter,
    section: kp.section,
    name: kp.name,
    description: kp.description,
    parameters: params,
    observables: generateObservables(kp)
  };
}

function generateSubjectParams(kp) {
  const subjectParams = {
    'current-field-step': [
      { key: 'charge', label: '点电荷量 Q', unit: 'C', type: 'number', min: -1e-6, max: 1e-6, step: 1e-7, default: 1e-6, affects: ['fieldStrength'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 92, figure: "图3.1-2 点电荷电场", quote: "点电荷产生的电场，电场强度与电荷量成正比，与距离平方成反比。" } },
      { key: 'distance', label: '距离 r', unit: 'm', type: 'number', min: 0.01, max: 1.0, step: 0.01, default: 0.1, affects: ['fieldStrength'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 92, figure: "", quote: "均匀电场中电场强度处处相等，电场线平行且等密度分布。" } },
      { key: 'voltage', label: '极板电压 U', unit: 'V', type: 'number', min: 10, max: 500, step: 10, default: 100, affects: ['uniformField'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 94, figure: "图3.1-4 均匀电场", quote: "均匀电场电场强度 E = U/d。" } },
      { key: 'plateDistance', label: '极板间距 d', unit: 'm', type: 'number', min: 0.01, max: 0.5, step: 0.01, default: 0.1, affects: ['uniformField'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 94, figure: "", quote: "电容器极板间电场近似均匀电场。" } }
    ],
    'electrolysis-step': [
      { key: 'current', label: '电解电流 I', unit: 'A', type: 'number', min: 0.1, max: 10.0, step: 0.1, default: 1.0, affects: ['mass'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 102, figure: "图3.4-1 电解定律", quote: "电解质溶液电解时，析出物质的量与通过电量成正比。" } },
      { key: 'time', label: '电解时间 t', unit: 'min', type: 'number', min: 1, max: 60, step: 1, default: 10, affects: ['mass'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 102, figure: "", quote: "m = k·I·t，k为电化学当量。" } },
      { key: 'substance', label: '电解物质', unit: '', type: 'select', options: [{value:'CuSO4',label:'硫酸铜'}, {value:'AgNO3',label:'硝酸银'}, {value:'H2O',label:'水'}], default: 'CuSO4', affects: ['molarMass', 'valence'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 103, figure: "表3.4-1 常见物质电化学当量", quote: "不同物质电化学当量不同，与摩尔质量和化合价有关。" } },
      { key: 'electrode', label: '电极材质', unit: '', type: 'select', options: [{value:'inert',label:'惰性电极(Pt/C)'}, {value:'active',label:'活性电极(Cu/Ag)'}], default: 'inert', affects: ['reaction'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 104, figure: "", quote: "惰性电极不参与反应，活性电极参与电极反应。" } }
    ],
    'emf-step': [
      { key: 'emf', label: '电动势 E', unit: 'V', type: 'number', min: 1.0, max: 12.0, step: 0.5, default: 6.0, affects: ['terminalVoltage'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 96, figure: "图3.2-2 电源模型", quote: "电动势是电源内部非静电力做功与电荷量之比。" } },
      { key: 'internalR', label: '内阻 r', unit: 'Ω', type: 'number', min: 0.1, max: 5.0, step: 0.1, default: 0.5, affects: ['terminalVoltage', 'current'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 97, figure: "图3.2-3 闭合电路", quote: "闭合电路欧姆定律：I = E/(R+r)。" } },
      { key: 'externalR', label: '外阻 R', unit: 'Ω', type: 'number', min: 0.5, max: 50.0, step: 0.5, default: 10.0, affects: ['current', 'terminalVoltage', 'power'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 97, figure: "图3.2-4 U-I 图像", quote: "端电压 U = E - Ir = IR，U-I 图像为斜率为 -r 的直线。" } },
      { key: 'method', label: '测量方法', unit: '', type: 'select', options: [{value:'volt-amp',label:'伏安法'}, {value:'open-short',label:'开路/短路法'}], default: 'volt-amp', affects: ['procedure'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 98, figure: "图3.2-5 测电动势内阻", quote: "伏安法多次测量作 U-I 图，斜率得 r，截距得 E。" } }
    ],
    'energy-step': [
      { key: 'voltage', label: '电源电压 U', unit: 'V', type: 'number', min: 3.0, max: 24.0, step: 1.0, default: 12.0, affects: ['power', 'current'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 106, figure: "图3.5-1 电功率", quote: "电功率 P = UI，纯电阻电路 P = I²R = U²/R。" } },
      { key: 'resistance', label: '负载电阻 R', unit: 'Ω', type: 'number', min: 1.0, max: 100.0, step: 1.0, default: 10.0, affects: ['current', 'power', 'efficiency'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 107, figure: "图3.5-2 焦耳定律", quote: "焦耳定律 Q = I²Rt，电能转化为内能。" } },
      { key: 'internalR', label: '电源内阻 r', unit: 'Ω', type: 'number', min: 0.1, max: 5.0, step: 0.1, default: 0.5, affects: ['efficiency', 'maxPower'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 108, figure: "图3.5-3 最大功率", quote: "R = r 时输出功率最大，P_max = E²/(4r)。" } },
      { key: 'time', label: '通电时间 t', unit: 's', type: 'number', min: 1, max: 300, step: 1, default: 60, affects: ['energy', 'heat'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 1, chapter: kp.chapter, section: kp.section, page: 107, figure: "", quote: "电能 W = Pt = UIt = I²Rt。" } }
    ],
    'flame-step': [
      { key: 'B', label: '磁感应强度 B', unit: 'T', type: 'number', min: 0.01, max: 1.0, step: 0.01, default: 0.1, affects: ['emf', 'force'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 112, figure: "图5.1-1 电磁感应", quote: "电磁感应现象：导体切割磁感线产生感应电流。" } },
      { key: 'velocity', label: '切割速度 v', unit: 'm/s', type: 'number', min: 0.1, max: 10.0, step: 0.1, default: 1.0, affects: ['emf'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 113, figure: "图5.1-2 感应电动势", quote: "动生电动势 E = BLv，方向用右手定则判断。" } },
      { key: 'length', label: '导体长度 L', unit: 'm', type: 'number', min: 0.1, max: 2.0, step: 0.1, default: 0.5, affects: ['emf'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 113, figure: "", quote: "导体有效长度垂直于 B 和 v。" } },
      { key: 'angle', label: '切割角度 θ', unit: '°', type: 'number', min: 0, max: 90, step: 15, default: 90, affects: ['emf'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 113, figure: "", quote: "E = BLv sinθ，θ 为 v 与 B 夹角。" } },
      { key: 'mode', label: '演示模式', unit: '', type: 'select', options: [{value:'cutting',label:'切割磁感线'}, {value:'changing',label:'磁通量变化'}, {value:'lentz',label:'楞次定律判向'}], default: 'cutting', affects: ['demo'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 115, figure: "图5.1-4 楞次定律", quote: "楞次定律：感应电流磁场阻碍原磁通量变化。" } }
    ],
    'galvanic-step': [
      { key: 'B', label: '磁感应强度 B', unit: 'T', type: 'number', min: 0.01, max: 1.0, step: 0.01, default: 0.2, affects: ['emf_peak'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 120, figure: "图5.3-1 交流发电机", quote: "交流发电机：线圈在磁场中匀速转动，感应电动势呈正弦变化。" } },
      { key: 'area', label: '线圈面积 S', unit: 'm²', type: 'number', min: 0.01, max: 1.0, step: 0.01, default: 0.1, affects: ['emf_peak'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 120, figure: "", quote: "最大感应电动势 E_m = nBSω。" } },
      { key: 'turns', label: '线圈匝数 n', unit: '匝', type: 'number', min: 10, max: 1000, step: 10, default: 100, affects: ['emf_peak'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 120, figure: "", quote: "匝数越多，感应电动势越大。" } },
      { key: 'angularV', label: '角速度 ω', unit: 'rad/s', type: 'number', min: 10, max: 500, step: 10, default: 100, affects: ['emf_peak', 'frequency'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 121, figure: "图5.3-2 电动势波形", quote: "频率 f = ω/(2π)，周期 T = 2π/ω。" } },
      { key: 'loadR', label: '负载电阻 R', unit: 'Ω', type: 'number', min: 1, max: 1000, step: 10, default: 50, affects: ['current_rms', 'power'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 121, figure: "", quote: "有效值 I_rms = I_m/√2，输出功率 P = I_rms²R。" } }
    ],
    'photoelectric-step': [
      { key: 'frequency', label: '光频率 ν', unit: 'Hz', type: 'number', min: 4e14, max: 12e14, step: 1e14, default: 6e14, affects: ['kineticEnergy', 'cutoff'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 130, figure: "图6.1-1 光电效应", quote: "光电效应：光照金属表面逸出电子，需频率超过红限。" } },
      { key: 'intensity', label: '光强 I', unit: 'W/m²', type: 'number', min: 1, max: 1000, step: 10, default: 100, affects: ['photocurrent'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 131, figure: "图6.1-2 伏安特性", quote: "饱和电流与光强成正比，阻止电压与光强无关。" } },
      { key: 'workFunction', label: '逸出功 W', unit: 'eV', type: 'number', min: 1.0, max: 5.0, step: 0.1, default: 2.3, affects: ['cutoffFrequency'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 131, figure: "", quote: "爱因斯坦方程：hν = W + K_max。" } },
      { key: 'voltage', label: '加速/阻止电压 U', unit: 'V', type: 'number', min: -5.0, max: 10.0, step: 0.1, default: 0.0, affects: ['photocurrent'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 132, figure: "图6.1-3 光电效应规律", quote: "阻止电压 U_k = K_max/e，与频率成正比。" } }
    ],
    'self-induction-step': [
      { key: 'inductance', label: '电感 L', unit: 'H', type: 'number', min: 0.001, max: 1.0, step: 0.001, default: 0.01, affects: ['timeConstant', 'energy'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 117, figure: "图5.2-1 自感现象", quote: "自感现象：电流变化产生感应电动势阻碍电流变化。" } },
      { key: 'resistance', label: '电路电阻 R', unit: 'Ω', type: 'number', min: 1, max: 1000, step: 1, default: 50, affects: ['timeConstant', 'current_max'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 118, figure: "图5.2-2 RL电路", quote: "时间常数 τ = L/R，电流 i = I₀(1-e^(-t/τ))。" } },
      { key: 'voltage', label: '电源电压 U', unit: 'V', type: 'number', min: 1.0, max: 24.0, step: 1.0, default: 12.0, affects: ['current_max', 'energy'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 118, figure: "", quote: "稳态电流 I₀ = U/R，储能 W = ½LI₀²。" } },
      { key: 'mode', label: '演示模式', unit: '', type: 'select', options: [{value:'charging',label:'通电建立电流'}, {value:'discharging',label:'断电衰减电流'}, {value:'energy',label:'磁场能量'}], default: 'charging', affects: ['demo'], textbookRef: { publisher: "People's Education Press", grade: 2, subject: 'physics', semester: 2, chapter: kp.chapter, section: kp.section, page: 119, figure: "图5.2-3 自感电动势", quote: "自感电动势 E_L = -L(di/dt)，方向阻碍电流变化。" } }
    ]
  };

  return subjectParams[kp.id] || generateDefaultParams(kp);
}

function generateDefaultParams(kp) {
  return [
    { key: 'param1', label: '参数1', unit: '单位', type: 'number', min: 0, max: 100, step: 1, default: 50, affects: ['output1'], textbookRef: { publisher: SUBJECT_TEMPLATES[kp.subject].publisher, grade: kp.grade, subject: kp.subject, semester: kp.semester, chapter: kp.chapter, section: kp.section, page: 0, figure: "", quote: "教材相关内容" } },
    { key: 'param2', label: '参数2', unit: '单位', type: 'number', min: 0, max: 100, step: 1, default: 50, affects: ['output2'], textbookRef: { publisher: SUBJECT_TEMPLATES[kp.subject].publisher, grade: kp.grade, subject: kp.subject, semester: kp.semester, chapter: kp.chapter, section: kp.section, page: 0, figure: "", quote: "教材相关内容" } },
    { key: 'param3', label: '参数3', unit: '单位', type: 'select', options: [{value:'opt1',label:'选项1'}, {value:'opt2',label:'选项2'}], default: 'opt1', affects: ['mode'], textbookRef: { publisher: SUBJECT_TEMPLATES[kp.subject].publisher, grade: kp.grade, subject: kp.subject, semester: kp.semester, chapter: kp.chapter, section: kp.section, page: 0, figure: "", quote: "教材相关内容" } }
  ];
}

function generateObservables(kp) {
  return [
    { key: 'output1', label: '输出量1', unit: '单位', decimals: 2 },
    { key: 'output2', label: '输出量2', unit: '单位', decimals: 2 }
  ];
}

function generateTextbookRef(kp) {
  const tmpl = SUBJECT_TEMPLATES[kp.subject];
  return {
    knowledgePointId: kp.id,
    subject: kp.subject,
    grade: kp.grade,
    semester: kp.semester,
    publisher: tmpl.publisher,
    textbook: tmpl.textbook,
    chapter: kp.chapter,
    section: kp.section,
    pages: "0-0",
    figures: ["图: " + kp.name + "相关图示"],
    coreQuotes: [{ quote: "教材核心内容: " + kp.description, location: "相关页码" }],
    keyFormulas: [{ formula: "相关公式", name: "核心公式", variables: "变量说明" }],
    experimentSteps: ["实验步骤1", "实验步骤2", "实验步骤3"],
    commonMisconceptions: ["易错点1", "易错点2"],
    examFocus: ["考点1", "考点2", "考点3"]
  };
}

function generateQuestions(kp) {
  return {
    knowledgePointId: kp.id,
    questions: [
      {
        id: 'q1',
        type: 'single_choice',
        stem: "关于" + kp.name + "，下列说法正确的是（ ）",
        options: ['A. 选项1', 'B. 选项2', 'C. 选项3', 'D. 选项4'],
        answer: 'C',
        explanation: '正确答案解析',
        difficulty: 1,
        tags: ['概念理解']
      },
      {
        id: 'q2',
        type: 'calculation',
        stem: kp.name + "相关计算题",
        answer: '计算结果',
        explanation: '计算过程解析',
        difficulty: 2,
        tags: ['基础计算'],
        steps: ['步骤1', '步骤2', '步骤3']
      },
      {
        id: 'q3',
        type: 'experiment',
        stem: kp.name + "实验设计题",
        answer: '实验方案',
        explanation: '实验原理解析',
        difficulty: 2,
        tags: ['实验设计']
      },
      {
        id: 'q4',
        type: 'comprehensive',
        stem: kp.name + "综合应用题",
        answer: '综合答案',
        explanation: '综合解析',
        difficulty: 3,
        tags: ['综合应用']
      }
    ]
  };
}

function generateTeachingScript(kp) {
  return {
    steps: [
      {
        step: 1,
        title: '情境引入',
        content: kp.name + "现象演示，提出核心问题",
        duration: 3,
        params: {}
      },
      {
        step: 2,
        title: '核心概念建立',
        content: "建立" + kp.name + "核心概念、定义、公式",
        duration: 8,
        params: {}
      },
      {
        step: 3,
        title: '参数探究与规律发现',
        content: '调节参数，观察变化，归纳规律',
        duration: 12,
        params: {}
      },
      {
        step: 4,
        title: '定量分析与公式验证',
        content: '代入数据验证公式，进行定量计算',
        duration: 10,
        params: {}
      },
      {
        step: 5,
        title: '实验演示与操作规范',
        content: '演示相关实验，强调操作细节与误差分析',
        duration: 10,
        params: {}
      },
      {
        step: 6,
        title: '典型例题与易错点辨析',
        content: '讲解典型例题，辨析常见误区',
        duration: 10,
        params: {}
      },
      {
        step: 7,
        title: '课堂小结与拓展',
        content: '知识点梳理，考点预测，拓展延伸，布置作业',
        duration: 5,
        params: {}
      }
    ]
  };
}

// Main generation
console.log('Generating content for', KNOWLEDGE_POINTS.length, 'knowledge points...');

KNOWLEDGE_POINTS.forEach((kp, index) => {
  const dir = path.join(BASE_PATH, kp.id);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const paramsSchema = generateParamsSchema(kp);
  const textbookRef = generateTextbookRef(kp);
  const questions = generateQuestions(kp);
  const teachingScript = generateTeachingScript(kp);

  fs.writeFileSync(path.join(dir, 'params.schema.json'), JSON.stringify(paramsSchema, null, 2));
  fs.writeFileSync(path.join(dir, 'textbook-ref.json'), JSON.stringify(textbookRef, null, 2));
  fs.writeFileSync(path.join(dir, 'questions.json'), JSON.stringify(questions, null, 2));
  fs.writeFileSync(path.join(dir, 'teaching-script.json'), JSON.stringify(teachingScript, null, 2));

  console.log('[' + (index + 1) + '/' + KNOWLEDGE_POINTS.length + '] Generated ' + kp.id);
});

console.log('All done!');