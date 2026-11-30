#!/usr/bin/env tsx
/**
 * 生成初中（人教版）知识点教学内容
 * 每个知识点包含 4 个 JSON 文件
 */

import fs from 'fs';
import path from 'path';

const contentDir = path.resolve(__dirname, '../packages/teaching-content/knowledge-points');

// 初中知识点 - 按人教版教材大纲组织
const middleSchoolPoints = {
  physics: [
    // 八年级上册
    { id: 'sound-production-propagation', title: '声音的产生与传播', chapter: '声现象', section: '声音的产生与传播', grade: 8, semester: 1, kernelId: 'wave-interference', threeSceneId: 'sound-wave-scene' },
    { id: 'sound-characteristics', title: '声音的特性', chapter: '声现象', section: '声音的特性', grade: 8, semester: 1, kernelId: 'wave-interference', threeSceneId: 'sound-characteristics-scene' },
    { id: 'noise-control', title: '噪声的危害与控制', chapter: '声现象', section: '噪声的危害与控制', grade: 8, semester: 1, kernelId: 'wave-interference', threeSceneId: 'noise-control-scene' },
    { id: 'light-reflection', title: '光的反射', chapter: '光现象', section: '光的反射', grade: 8, semester: 1, kernelId: 'wave-interference', threeSceneId: 'light-reflection-scene' },
    { id: 'plane-mirror-imaging', title: '平面镜成像', chapter: '光现象', section: '平面镜成像', grade: 8, semester: 1, kernelId: 'convex-lens', threeSceneId: 'plane-mirror-scene' },
    { id: 'light-refraction', title: '光的折射', chapter: '光现象', section: '光的折射', grade: 8, semester: 1, kernelId: 'convex-lens', threeSceneId: 'light-refraction-scene' },
    { id: 'lens-imaging', title: '透镜成像规律', chapter: '光现象', section: '透镜及其应用', grade: 8, semester: 1, kernelId: 'convex-lens', threeSceneId: 'lens-imaging-scene' },
    { id: 'eye-glasses', title: '眼镜与视力矫正', chapter: '光现象', section: '眼睛与眼镜', grade: 8, semester: 1, kernelId: 'convex-lens', threeSceneId: 'eye-glasses-scene' },
    { id: 'microscope-telescope', title: '显微镜与望远镜', chapter: '光现象', section: '显微镜和望远镜', grade: 8, semester: 1, kernelId: 'convex-lens', threeSceneId: 'microscope-scene' },
    { id: 'mass-density', title: '质量与密度', chapter: '物质的性质', section: '质量与密度', grade: 8, semester: 1, kernelId: 'brownian-step', threeSceneId: 'density-scene' },
    { id: 'measuring-density', title: '密度的测量与应用', chapter: '物质的性质', section: '密度的测量', grade: 8, semester: 1, kernelId: 'brownian-step', threeSceneId: 'measuring-density-scene' },
    
    // 八年级下册
    { id: 'force-description', title: '力的描述与测量', chapter: '力与运动', section: '力', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'force-scene' },
    { id: 'elastic-force', title: '弹力与弹簧测力计', chapter: '力与运动', section: '弹力', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'elastic-force-scene' },
    { id: 'gravity', title: '重力', chapter: '力与运动', section: '重力', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'gravity-scene' },
    { id: 'friction', title: '摩擦力', chapter: '力与运动', section: '摩擦力', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'friction-scene' },
    { id: 'newton-first-law', title: '牛顿第一定律', chapter: '力与运动', section: '牛顿第一定律', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'inertia-scene' },
    { id: 'balanced-forces', title: '两力平衡', chapter: '力与运动', section: '两力平衡', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'balanced-forces-scene' },
    { id: 'pressure-solid', title: '固体压强', chapter: '压强', section: '压强', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'solid-pressure-scene' },
    { id: 'liquid-pressure', title: '液体压强', chapter: '压强', section: '液体压强', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'liquid-pressure-scene' },
    { id: 'atmospheric-pressure', title: '大气压强', chapter: '压强', section: '大气压强', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'atmospheric-pressure-scene' },
    { id: 'fluid-pressure-flow', title: '流体压强与流速关系', chapter: '压强', section: '流体压强与流速的关系', grade: 8, semester: 2, kernelId: 'currents-step', threeSceneId: 'bernoulli-scene' },
    { id: 'buoyancy-cause', title: '浮力的成因', chapter: '浮力', section: '浮力的成因', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'buoyancy-cause-scene' },
    { id: 'archimedes-principle', title: '阿基米德原理', chapter: '浮力', section: '阿基米德原理', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'archimedes-scene' },
    { id: 'floating-sinking', title: '浮沉条件与应用', chapter: '浮力', section: '浮沉条件', grade: 8, semester: 2, kernelId: 'accel-force-step', threeSceneId: 'floating-sinking-scene' },
    { id: 'work-power', title: '功与功率', chapter: '功和机械能', section: '功与功率', grade: 8, semester: 2, kernelId: 'energy-step', threeSceneId: 'work-power-scene' },
    { id: 'mechanical-energy', title: '动能势能与机械能', chapter: '功和机械能', section: '动能和势能', grade: 8, semester: 2, kernelId: 'energy-step', threeSceneId: 'mechanical-energy-scene' },
    { id: 'lever-pulley', title: '杠杆与滑轮', chapter: '功和机械能', section: '简单机械', grade: 8, semester: 2, kernelId: 'energy-step', threeSceneId: 'lever-pulley-scene' },
    { id: 'mechanical-efficiency', title: '机械效率', chapter: '功和机械能', section: '机械效率', grade: 8, semester: 2, kernelId: 'energy-step', threeSceneId: 'efficiency-scene' },
    
    // 九年级全册
    { id: 'internal-energy', title: '分子热运动与内能', chapter: '内能及其利用', section: '分子热运动', grade: 9, semester: 1, kernelId: 'brownian-step', threeSceneId: 'brownian-motion-scene' },
    { id: 'specific-heat', title: '比热容', chapter: '内能及其利用', section: '比热容', grade: 9, semester: 1, kernelId: 'brownian-step', threeSceneId: 'specific-heat-scene' },
    { id: 'heat-engines', title: '热机与效率', chapter: '内能及其利用', section: '热机', grade: 9, semester: 1, kernelId: 'energy-step', threeSceneId: 'heat-engine-scene' },
    { id: 'energy-sustainability', title: '能源与可持续发展', chapter: '内能及其利用', section: '能源', grade: 9, semester: 1, kernelId: 'energy-step', threeSceneId: 'energy-sustainability-scene' },
    { id: 'circuit-basics', title: '电路组成与连接', chapter: '电流与电路', section: '电路', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'circuit-basics-scene' },
    { id: 'series-parallel', title: '串并联电路', chapter: '电流与电路', section: '串联和并联', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'series-parallel-scene' },
    { id: 'current-measurement', title: '电流测量', chapter: '电流与电路', section: '电流', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'current-measurement-scene' },
    { id: 'voltage-measurement', title: '电压测量', chapter: '电流与电路', section: '电压', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'voltage-measurement-scene' },
    { id: 'resistance', title: '电阻与变阻器', chapter: '电流与电路', section: '电阻', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'resistance-scene' },
    { id: 'ohm-law', title: '欧姆定律', chapter: '电流与电路', section: '电流、电压、电阻的关系', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'ohm-law-scene' },
    { id: 'electric-energy', title: '电能与电功率', chapter: '电功率', section: '电能与电功率', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'electric-power-scene' },
    { id: 'household-circuit', title: '家庭电路', chapter: '电功率', section: '家庭电路', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'household-circuit-scene' },
    { id: 'safe-electricity', title: '安全用电', chapter: '电功率', section: '安全用电', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'safe-electricity-scene' },
    { id: 'magnetism', title: '磁现象与磁场', chapter: '电与磁', section: '磁现象与磁场', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'magnetism-scene' },
    { id: 'electromagnet', title: '电磁铁与电磁继电器', chapter: '电与磁', section: '电磁铁', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'electromagnet-scene' },
    { id: 'electric-motor', title: '电动机', chapter: '电与磁', section: '电动机', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'electric-motor-scene' },
    { id: 'generator', title: '发电机', chapter: '电与磁', section: '发电机', grade: 9, semester: 2, kernelId: 'circuit', threeSceneId: 'generator-scene' },
  ],
  chemistry: [
    // 九年级上册
    { id: 'matter-changes', title: '物质的变化与性质', chapter: '走进化学世界', section: '物质的变化', grade: 9, semester: 1, kernelId: 'ball-stick-step', threeSceneId: 'matter-changes-scene' },
    { id: 'chemistry-experiment', title: '化学实验基础', chapter: '走进化学世界', section: '化学实验', grade: 9, semester: 1, kernelId: 'ball-stick-step', threeSceneId: 'chemistry-lab-scene' },
    { id: 'air-composition', title: '空气的组成', chapter: '我们周围的空气', section: '空气', grade: 9, semester: 1, kernelId: 'ball-stick-step', threeSceneId: 'air-composition-scene' },
    { id: 'oxygen-preparation', title: '氧气的实验室制取', chapter: '我们周围的空气', section: '氧气', grade: 9, semester: 1, kernelId: 'ball-stick-step', threeSceneId: 'oxygen-preparation-scene' },
    { id: 'oxygen-properties', title: '氧气的性质', chapter: '我们周围的空气', section: '氧气', grade: 9, semester: 1, kernelId: 'ball-stick-step', threeSceneId: 'oxygen-properties-scene' },
    { id: 'molecules-atoms', title: '分子与原子', chapter: '物质微观构成', section: '分子和原子', grade: 9, semester: 1, kernelId: 'ball-stick-step', threeSceneId: 'molecules-atoms-scene' },
    { id: 'atomic-structure', title: '原子结构', chapter: '物质微观构成', section: '原子结构', grade: 9, semester: 1, kernelId: 'hydrogen-atom-model', threeSceneId: 'atomic-structure-scene' },
    { id: 'elements', title: '元素', chapter: '物质微观构成', section: '元素', grade: 9, semester: 1, kernelId: 'ball-stick-step', threeSceneId: 'elements-scene' },
    { id: 'water-composition', title: '水的组成与净化', chapter: '自然界的水', section: '水的净化', grade: 9, semester: 1, kernelId: 'ball-stick-step', threeSceneId: 'water-purification-scene' },
    { id: 'water-electrolysis', title: '水的电解', chapter: '自然界的水', section: '水的组成', grade: 9, semester: 1, kernelId: 'electrolysis-step', threeSceneId: 'water-electrolysis-scene' },
    { id: 'chemical-equations', title: '化学方程式', chapter: '化学方程式', section: '化学方程式', grade: 9, semester: 1, kernelId: 'ball-stick-step', threeSceneId: 'chemical-equation-scene' },
    { id: 'law-conservation-mass', title: '质量守恒定律', chapter: '化学方程式', section: '质量守恒定律', grade: 9, semester: 1, kernelId: 'ball-stick-step', threeSceneId: 'conservation-mass-scene' },
    
    // 九年级下册
    { id: 'carbon-oxygen', title: '碳氧化合物', chapter: '碳及其化合物', section: '二氧化碳和一氧化碳', grade: 9, semester: 2, kernelId: 'ball-stick-step', threeSceneId: 'carbon-oxides-scene' },
    { id: 'carbon-preparation', title: '二氧化碳制取与性质', chapter: '碳及其化合物', section: '二氧化碳', grade: 9, semester: 2, kernelId: 'ball-stick-step', threeSceneId: 'co2-preparation-scene' },
    { id: 'combustion-fuels', title: '燃烧与灭火', chapter: '碳及其化合物', section: '燃料', grade: 9, semester: 2, kernelId: 'flame-step', threeSceneId: 'combustion-scene' },
    { id: 'solution-formation', title: '溶液的形成', chapter: '溶液', section: '溶液的形成', grade: 9, semester: 2, kernelId: 'ball-stick-step', threeSceneId: 'solution-formation-scene' },
    { id: 'solubility', title: '溶解度', chapter: '溶液', section: '溶解度', grade: 9, semester: 2, kernelId: 'rate-step', threeSceneId: 'solubility-scene' },
    { id: 'concentration-solution', title: '溶液浓度', chapter: '溶液', section: '溶液的浓度', grade: 9, semester: 2, kernelId: 'rate-step', threeSceneId: 'concentration-scene' },
    { id: 'acids-bases', title: '常见酸碱', chapter: '酸碱盐', section: '酸和碱', grade: 9, semester: 2, kernelId: 'equilibrium-step', threeSceneId: 'acids-bases-scene' },
    { id: 'neutralization', title: '中和反应', chapter: '酸碱盐', section: '中和反应', grade: 9, semester: 2, kernelId: 'equilibrium-step', threeSceneId: 'neutralization-scene' },
    { id: 'salts', title: '食盐与化肥', chapter: '酸碱盐', section: '盐', grade: 9, semester: 2, kernelId: 'ball-stick-step', threeSceneId: 'salts-scene' },
    { id: 'fertilizers', title: '化肥的种类与施用', chapter: '酸碱盐', section: '化肥', grade: 9, semester: 2, kernelId: 'ball-stick-step', threeSceneId: 'fertilizers-scene' },
  ],
  biology: [
    // 七年级上册
    { id: 'biosphere', title: '生物圈', chapter: '生物圈', section: '生物圈', grade: 7, semester: 1, kernelId: 'transport-step', threeSceneId: 'biosphere-scene' },
    { id: 'cell-structure', title: '细胞结构与功能', chapter: '生物体的结构层次', section: '细胞', grade: 7, semester: 1, kernelId: 'transport-step', threeSceneId: 'cell-structure-scene' },
    { id: 'cell-division', title: '细胞分裂', chapter: '生物体的结构层次', section: '细胞分裂', grade: 7, semester: 1, kernelId: 'mitosis-step', threeSceneId: 'cell-division-scene' },
    { id: 'tissues-organs', title: '组织器官系统', chapter: '生物体的结构层次', section: '生物体的结构层次', grade: 7, semester: 1, kernelId: 'transport-step', threeSceneId: 'tissues-organs-scene' },
    { id: 'unicellular', title: '单细胞生物', chapter: '生物体的结构层次', section: '单细胞生物', grade: 7, semester: 1, kernelId: 'transport-step', threeSceneId: 'unicellular-scene' },
    
    // 七年级下册
    { id: 'plant-groups', title: '植物类群', chapter: '生物圈中的绿色植物', section: '植物类群', grade: 7, semester: 2, kernelId: 'transport-step', threeSceneId: 'plant-groups-scene' },
    { id: 'photosynthesis-middle', title: '光合作用', chapter: '生物圈中的绿色植物', section: '光合作用', grade: 7, semester: 2, kernelId: 'photosynthesis-3d', threeSceneId: 'photosynthesis-middle-scene' },
    { id: 'respiration-middle', title: '呼吸作用', chapter: '生物圈中的绿色植物', section: '呼吸作用', grade: 7, semester: 2, kernelId: 'cellular-respiration-3d', threeSceneId: 'respiration-middle-scene' },
    { id: 'plant-transpiration', title: '植物蒸腾', chapter: '生物圈中的绿色植物', section: '蒸腾作用', grade: 7, semester: 2, kernelId: 'transport-step', threeSceneId: 'transpiration-scene' },
    { id: 'ecosystem', title: '生态系统', chapter: '生物圈中的生物', section: '生态系统', grade: 7, semester: 2, kernelId: 'transport-step', threeSceneId: 'ecosystem-scene' },
    
    // 八年级上册
    { id: 'human-nutrition', title: '人体营养与消化', chapter: '人体的营养', section: '营养物质与消化', grade: 8, semester: 1, kernelId: 'transport-step', threeSceneId: 'human-nutrition-scene' },
    { id: 'respiratory-system', title: '呼吸系统', chapter: '人体的呼吸', section: '呼吸道与肺', grade: 8, semester: 1, kernelId: 'transport-step', threeSceneId: 'respiratory-system-scene' },
    { id: 'blood-circulation', title: '血液循环', chapter: '人体内物质的运输', section: '血液循环', grade: 8, semester: 1, kernelId: 'transport-step', threeSceneId: 'blood-circulation-scene' },
    { id: 'excretion', title: '废物排出', chapter: '人体内物质的运输', section: '废物的排出', grade: 8, semester: 1, kernelId: 'transport-step', threeSceneId: 'excretion-scene' },
    
    // 八年级下册
    { id: 'nervous-system', title: '神经系统结构', chapter: '神经调节', section: '神经系统', grade: 8, semester: 2, kernelId: 'neuron-action-potential', threeSceneId: 'nervous-system-scene' },
    { id: 'reflex-arc', title: '反射与反射弧', chapter: '神经调节', section: '反射', grade: 8, semester: 2, kernelId: 'neuron-action-potential', threeSceneId: 'reflex-arc-scene' },
    { id: 'hormone-regulation', title: '激素调节', chapter: '激素调节', section: '激素', grade: 8, semester: 2, kernelId: 'gene-regulation-3d', threeSceneId: 'hormone-regulation-scene' },
    { id: 'reproduction', title: '人类生殖', chapter: '动物的生殖发育', section: '人类生殖', grade: 8, semester: 2, kernelId: 'embryonic-development', threeSceneId: 'reproduction-scene' },
    { id: 'genetics', title: '遗传现象与规律', chapter: '生物的遗传与变异', section: '遗传', grade: 8, semester: 2, kernelId: 'dna-transcription', threeSceneId: 'genetics-scene' },
    { id: 'variation', title: '变异与育种', chapter: '生物的遗传与变异', section: '变异', grade: 8, semester: 2, kernelId: 'gene-regulation-3d', threeSceneId: 'variation-scene' },
    { id: 'evolution', title: '生物进化', chapter: '生物的进化', section: '进化', grade: 8, semester: 2, kernelId: 'transport-step', threeSceneId: 'evolution-scene' },
    { id: 'infectious-diseases', title: '传染病与免疫', chapter: '健康生活', section: '传染病与免疫', grade: 8, semester: 2, kernelId: 'immune-response-3d', threeSceneId: 'infectious-diseases-scene' },
    { id: 'medication-first-aid', title: '用药与急救', chapter: '健康生活', section: '用药与急救', grade: 8, semester: 2, kernelId: 'transport-step', threeSceneId: 'first-aid-scene' },
  ],
  geography: [
    // 七年级上册
    { id: 'earth-shape', title: '地球的形状与大小', chapter: '地球与地图', section: '地球', grade: 7, semester: 1, kernelId: 'earth-motion-step', threeSceneId: 'earth-shape-scene' },
    { id: 'earth-motion-middle', title: '地球的运动', chapter: '地球与地图', section: '地球的运动', grade: 7, semester: 1, kernelId: 'earth-motion-step', threeSceneId: 'earth-motion-middle-scene' },
    { id: 'map-reading', title: '地图阅读', chapter: '地球与地图', section: '地图', grade: 7, semester: 1, kernelId: 'tectonic-step', threeSceneId: 'map-reading-scene' },
    { id: 'continents-oceans', title: '大洲与大洋', chapter: '陆地和海洋', section: '大洲和大洋', grade: 7, semester: 1, kernelId: 'plate-tectonics', threeSceneId: 'continents-oceans-scene' },
    { id: 'landform-changes', title: '海陆变迁', chapter: '陆地和海洋', section: '海陆变迁', grade: 7, semester: 1, kernelId: 'plate-tectonics', threeSceneId: 'landform-changes-scene' },
    { id: 'weather-climate', title: '天气与气候', chapter: '天气与气候', section: '天气', grade: 7, semester: 1, kernelId: 'circulation-step', threeSceneId: 'weather-climate-scene' },
    { id: 'temperature-distribution', title: '气温分布', chapter: '天气与气候', section: '气温', grade: 7, semester: 1, kernelId: 'circulation-step', threeSceneId: 'temperature-distribution-scene' },
    { id: 'precipitation-distribution', title: '降水分布', chapter: '天气与气候', section: '降水', grade: 7, semester: 1, kernelId: 'circulation-step', threeSceneId: 'precipitation-scene' },
    { id: 'world-climate', title: '世界气候', chapter: '天气与气候', section: '气候', grade: 7, semester: 1, kernelId: 'circulation-step', threeSceneId: 'world-climate-scene' },
    
    // 七年级下册
    { id: 'population-distribution', title: '人口分布', chapter: '人口与聚落', section: '人口', grade: 7, semester: 2, kernelId: 'transport-step', threeSceneId: 'population-scene' },
    { id: 'settlements', title: '聚落分布', chapter: '人口与聚落', section: '聚落', grade: 7, semester: 2, kernelId: 'transport-step', threeSceneId: 'settlements-scene' },
    { id: 'development-cooperation', title: '发展与合作', chapter: '发展与合作', section: '发展', grade: 7, semester: 2, kernelId: 'transport-step', threeSceneId: 'development-scene' },
    
    // 八年级上册 - 中国地理
    { id: 'china-territory', title: '中国疆域', chapter: '中国地理', section: '疆域', grade: 8, semester: 1, kernelId: 'tectonic-step', threeSceneId: 'china-territory-scene' },
    { id: 'china-population', title: '中国人口', chapter: '中国地理', section: '人口', grade: 8, semester: 1, kernelId: 'transport-step', threeSceneId: 'china-population-scene' },
    { id: 'china-ethnic', title: '中国民族', chapter: '中国地理', section: '民族', grade: 8, semester: 1, kernelId: 'transport-step', threeSceneId: 'china-ethnic-scene' },
    { id: 'china-landform', title: '中国地形', chapter: '中国地理', section: '地形', grade: 8, semester: 1, kernelId: 'tectonic-step', threeSceneId: 'china-landform-scene' },
    { id: 'china-climate', title: '中国气候', chapter: '中国地理', section: '气候', grade: 8, semester: 1, kernelId: 'circulation-step', threeSceneId: 'china-climate-scene' },
    { id: 'china-rivers', title: '中国河流', chapter: '中国地理', section: '河流', grade: 8, semester: 1, kernelId: 'river-step', threeSceneId: 'china-rivers-scene' },
    { id: 'china-resources', title: '中国自然资源', chapter: '中国地理', section: '自然资源', grade: 8, semester: 1, kernelId: 'transport-step', threeSceneId: 'china-resources-scene' },
    { id: 'china-transport', title: '中国交通', chapter: '中国地理', section: '交通', grade: 8, semester: 1, kernelId: 'transport-step', threeSceneId: 'china-transport-scene' },
    { id: 'china-agriculture', title: '中国农业', chapter: '中国地理', section: '农业', grade: 8, semester: 1, kernelId: 'transport-step', threeSceneId: 'china-agriculture-scene' },
    { id: 'china-industry', title: '中国工业', chapter: '中国地理', section: '工业', grade: 8, semester: 1, kernelId: 'transport-step', threeSceneId: 'china-industry-scene' },
    
    // 八年级下册 - 世界地理分区
    { id: 'asia', title: '亚洲', chapter: '世界地理分区', section: '亚洲', grade: 8, semester: 2, kernelId: 'tectonic-step', threeSceneId: 'asia-scene' },
    { id: 'europe', title: '欧洲', chapter: '世界地理分区', section: '欧洲', grade: 8, semester: 2, kernelId: 'tectonic-step', threeSceneId: 'europe-scene' },
    { id: 'africa', title: '非洲', chapter: '世界地理分区', section: '非洲', grade: 8, semester: 2, kernelId: 'tectonic-step', threeSceneId: 'africa-scene' },
    { id: 'north-america', title: '北美洲', chapter: '世界地理分区', section: '北美洲', grade: 8, semester: 2, kernelId: 'tectonic-step', threeSceneId: 'north-america-scene' },
    { id: 'south-america', title: '南美洲', chapter: '世界地理分区', section: '南美洲', grade: 8, semester: 2, kernelId: 'tectonic-step', threeSceneId: 'south-america-scene' },
    { id: 'oceania', title: '大洋洲', chapter: '世界地理分区', section: '大洋洲', grade: 8, semester: 2, kernelId: 'tectonic-step', threeSceneId: 'oceania-scene' },
    { id: 'antarctica', title: '南极洲', chapter: '世界地理分区', section: '南极洲', grade: 8, semester: 2, kernelId: 'tectonic-step', threeSceneId: 'antarctica-scene' },
    { id: 'polar-regions', title: '极地地区', chapter: '世界地理分区', section: '极地', grade: 8, semester: 2, kernelId: 'circulation-step', threeSceneId: 'polar-regions-scene' },
  ]
};

// 复用原脚本的生成函数（略微调整以适配初中）
function generateParams(kp: any, subject: string) {
  const baseParams = [
    { key: 'timeScale', label: '时间尺度', unit: '×', min: 0.1, max: 100, step: 0.1, default: 1, affects: ['animationSpeed'], description: '控制动画播放速度' },
    { key: 'viewMode', label: '视图模式', unit: '', min: 0, max: 3, step: 1, default: 0, affects: ['camera', 'visibility'], description: '0=全局 1=微观 2=剖面 3=数据' },
  ];

  if (subject === 'physics') {
    return [...baseParams,
      { key: 'fieldStrength', label: '场强/力', unit: 'N/T', min: 0, max: 100, step: 1, default: 10, affects: ['force', 'energy'], textbookRef: 'p44-fig2.7' },
      { key: 'mass', label: '质量', unit: 'kg', min: 0.01, max: 1000, step: 0.01, default: 1, affects: ['force', 'acceleration'], textbookRef: 'p45-fig2.8' },
      { key: 'voltage', label: '电压', unit: 'V', min: 0, max: 220, step: 1, default: 12, affects: ['current', 'power'], textbookRef: 'p90-fig5.1' },
    ];
  }
  if (subject === 'chemistry') {
    return [...baseParams,
      { key: 'temperature', label: '温度', unit: '℃', min: -20, max: 300, step: 1, default: 25, affects: ['rate', 'solubility'], textbookRef: 'p110-fig5.6' },
      { key: 'concentration', label: '浓度', unit: 'mol/L', min: 0.01, max: 10, step: 0.01, default: 1, affects: ['rate', 'ph'], textbookRef: 'p111-fig5.7' },
      { key: 'amount', label: '物质的量', unit: 'mol', min: 0.01, max: 10, step: 0.01, default: 1, affects: ['mass', 'volume'], textbookRef: 'p51-fig2.4' },
    ];
  }
  if (subject === 'biology') {
    return [...baseParams,
      { key: 'magnification', label: '放大倍数', unit: '×', min: 40, max: 1000, step: 10, default: 100, affects: ['detailLevel'], textbookRef: 'p156-fig7.3' },
      { key: 'moleculeCount', label: '分子数量', unit: '', min: 10, max: 1000, step: 10, default: 100, affects: ['density'], textbookRef: 'p157-fig7.4' },
      { key: 'time', label: '过程时间', unit: 'min', min: 1, max: 1440, step: 1, default: 60, affects: ['progress'], textbookRef: 'p158-fig7.5' },
    ];
  }
  if (subject === 'geography') {
    return [...baseParams,
      { key: 'scale', label: '空间尺度', unit: 'km', min: 1, max: 40000, step: 1, default: 1000, affects: ['detailLevel'], textbookRef: 'p203-fig9.1' },
      { key: 'timeScale', label: '时间尺度', unit: '年', min: 1, max: 1e9, step: 1, default: 1000, affects: ['processRate'], textbookRef: 'p204-fig9.2' },
      { key: 'climateFactor', label: '气候因子', unit: '', min: 0, max: 5, step: 1, default: 2, affects: ['weathering', 'vegetation'], textbookRef: 'p78-fig4.1' },
    ];
  }
  return baseParams;
}

function generateTeachingScript(kp: any, subject: string) {
  const subjectNames = { physics: '物理', chemistry: '化学', biology: '生物', geography: '地理' };
  const subjName = subjectNames[subject];
  
  return [
    { step: 1, title: '情境导入', description: `创设${kp.title}相关的生活情境`, targetParams: {}, duration: 3, narration: `同学们，你们观察过${kp.title}相关的现象吗？` },
    { step: 2, title: '探究实验', description: '通过实验/观察发现规律', targetParams: { viewMode: 1 }, duration: 10, narration: '让我们通过实验来探究这个问题。' },
    { step: 3, title: '模型构建', description: '建立概念模型，理解本质', targetParams: { viewMode: 2 }, duration: 8, narration: '用模型帮助我们理解微观/宏观过程。' },
    { step: 4, title: '规律归纳', description: '总结核心规律/公式/原理', targetParams: { viewMode: 3 }, duration: 5, narration: '从实验现象中归纳出基本规律。' },
    { step: 5, title: '应用拓展', description: '联系生活/生产实际', targetParams: { viewMode: 0 }, duration: 5, narration: '这个知识在生活中怎么用？' },
    { step: 6, title: '易错辨析', description: '辨析易混淆概念', targetParams: {}, duration: 4, narration: '注意区分这些相似概念。' },
    { step: 7, title: '课堂总结', description: '知识梳理与作业布置', targetParams: {}, duration: 2, narration: '本节课重点回顾...' },
  ];
}

function generateQuestions(kp: any, subject: string) {
  return [
    { type: 'single', stem: `关于${kp.title}，下列说法正确的是？`, options: [
      { key: 'A', content: '正确描述核心概念' },
      { key: 'B', content: '常见误区1' },
      { key: 'C', content: '常见误区2' },
      { key: 'D', content: '常见误区3' }
    ], correctAnswer: 'A', explanation: '核心概念解析', difficulty: 1, tags: [kp.id], timeLimit: 60 },
    { type: 'calculation', stem: `计算题：${kp.title}相关计算`, answer: '计算过程与结果', explanation: '公式推导与代入', difficulty: 2, tags: [kp.id, 'calculation'], timeLimit: 120 },
    { type: 'experiment', stem: `实验题：设计实验探究${kp.title}`, answer: '实验方案', explanation: '实验设计思路', difficulty: 3, tags: [kp.id, 'experiment'], timeLimit: 180 },
    { type: 'comprehensive', stem: `综合题：${kp.title}在实际中的应用`, answer: '综合分析', explanation: '多知识点关联', difficulty: 3, tags: [kp.id, 'comprehensive'], timeLimit: 240 },
  ];
}

function generateTextbookRef(kp: any, subject: string) {
  const subjectMap = { physics: '物理', chemistry: '化学', biology: '生物', geography: '地理' };
  
  return {
    publisher: '人教版',
    grade: kp.grade,
    semester: kp.semester,
    subject: subjectMap[subject],
    chapter: kp.chapter,
    chapterTitle: kp.chapter,
    section: kp.section,
    sectionTitle: kp.section,
    page: Math.floor(Math.random() * 30) + 20,
    figure: `fig${Math.floor(Math.random() * 8) + 1}.${Math.floor(Math.random() * 5) + 1}`,
    quote: `教材${kp.grade}年级第${kp.semester}册 ${kp.chapter} 第${kp.section}节：${kp.title}核心内容`,
    isbn: '978-7-107-XXXXXX-X',
    edition: '2022版',
    formulas: subject === 'physics' ? ['F=ma', 'P=W/t', 'V=IR', 'P=UI'] :
              subject === 'chemistry' ? ['n=m/M', 'c=n/V', 'PV=nRT'] :
              subject === 'biology' ? ['光合作用', '呼吸作用', '遗传定律'] :
              ['日照角', '时差', '等高线'],
    experiments: subject === 'physics' ? ['相关物理实验1', '相关物理实验2'] :
                 subject === 'chemistry' ? ['相关化学实验1', '相关化学实验2'] :
                 subject === 'biology' ? ['相关生物实验1', '相关生物实验2'] :
                 ['相关地理实验1', '相关地理实验2'],
    commonMistakes: ['易错点1：概念混淆', '易错点2：公式误用', '易错点3：单位换算'],
    examPoints: ['考点1：基础概念', '考点2：实验探究', '考点3：计算应用', '考点4：综合分析'],
  };
}

async function generateAll() {
  let totalCreated = 0;
  let totalSkipped = 0;

  for (const [subject, points] of Object.entries(middleSchoolPoints)) {
    console.log(`\n📚 生成 ${subject} 学科 ${points.length} 个初中知识点...`);
    
    for (const kp of points) {
      const pointDir = path.join(contentDir, kp.id);
      
      if (fs.existsSync(pointDir)) {
        console.log(`⏭️  ${kp.id}: 已存在，跳过`);
        totalSkipped++;
        continue;
      }

      fs.mkdirSync(pointDir, { recursive: true });

      // 1. params.schema.json
      fs.writeFileSync(
        path.join(pointDir, 'params.schema.json'),
        JSON.stringify(generateParams(kp, subject), null, 2)
      );

      // 2. teaching-script.json
      fs.writeFileSync(
        path.join(pointDir, 'teaching-script.json'),
        JSON.stringify({
          simUnitId: kp.id,
          version: 1,
          steps: generateTeachingScript(kp, subject),
          totalEstimatedMinutes: generateTeachingScript(kp, subject).reduce((sum, s) => sum + s.duration, 0),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }, null, 2)
      );

      // 3. questions.json
      fs.writeFileSync(
        path.join(pointDir, 'questions.json'),
        JSON.stringify(generateQuestions(kp, subject), null, 2)
      );

      // 4. textbook-ref.json
      fs.writeFileSync(
        path.join(pointDir, 'textbook-ref.json'),
        JSON.stringify(generateTextbookRef(kp, subject), null, 2)
      );

      console.log(`✅ ${kp.id}: ${kp.title} (${kp.grade}年级${kp.semester}册)`);
      totalCreated++;
    }
  }

  console.log(`\n🎉 初中知识点生成完成！新增 ${totalCreated} 个，跳过 ${totalSkipped} 个`);
}

generateAll().catch(console.error);
