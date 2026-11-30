#!/usr/bin/env tsx
/**
 * 拓充学科内容：为现有 54 个知识点生成更丰富的教学内容
 * - 增加更多参数配置
 * - 完善教学脚本（更多步骤、更详细的参数预设）
 * - 增加题目难度梯度
 * - 补全教材溯源细节
 *
 * 用法: npx tsx scripts/expand-knowledge-points.ts
 */

import fs from 'fs';
import path from 'path';

const contentDir = path.resolve(__dirname, '../packages/teaching-content/knowledge-points');

// 学科分类映射
const subjectMap: Record<string, string> = {
  // Physics
  'capacitor-step': 'physics',
  'rate-step': 'physics',
  'mitosis-step': 'biology',
  'tectonic-step': 'geography',
  'centripetal-step': 'physics',
  'projectile-step': 'physics',
  'equilibrium-step': 'chemistry',
  'enzyme-step': 'biology',
  'water-cycle-step': 'geography',
  'accel-force-step': 'physics',
  'brownian-step': 'physics',
  'conductivity-step': 'physics',
  'current-field-step': 'physics',
  'electrolysis-step': 'chemistry',
  'emf-step': 'physics',
  'energy-step': 'physics',
  'flame-step': 'chemistry',
  'galvanic-step': 'chemistry',
  'photoelectric-step': 'physics',
  'self-induction-step': 'physics',
  'impulse-step': 'physics',
  'insolation-step': 'geography',
  'iron-step': 'chemistry',
  'karst-step': 'geography',
  'plasmolysis-step': 'biology',
  'smelting-step': 'chemistry',
  'sodium-step': 'chemistry',
  'soil-step': 'geography',
  'sulfur-step': 'chemistry',
  'sulfuric-step': 'chemistry',
  'thermal-step': 'physics',
  'titration-step': 'chemistry',
  'transport-step': 'biology',
  'currents-step': 'geography',
  'earth-motion-step': 'geography',
  'enso-step': 'geography',
  'river-step': 'geography',
  'wind-step': 'geography',
  'ammonia-step': 'chemistry',
  'ball-stick-step': 'chemistry',
  'blast-furnace-step': 'chemistry',
  'bromine-step': 'chemistry',
  'carbon-step': 'chemistry',
  'cement-step': 'chemistry',
  'chlor-alkali-step': 'chemistry',
  'chlorine-step': 'chemistry',
  'coal-gas-step': 'chemistry',
  'corrosion-step': 'chemistry',
  'hab er-step': 'chemistry',
  'heating-step': 'chemistry',
  'hou-soda-step': 'chemistry',
  'hydrolysis-step': 'chemistry',
  'nitric-lab-step': 'chemistry',
};

// 为每个知识点生成增强内容
type EnhancedContent = {
  extraParams: any[];
  extraTeachingSteps: any[];
  extraQuestions: any[];
  enhancedTextbookRef: any;
};

const enhancements: Record<string, EnhancedContent> = {
  'capacitor-step': {
    extraParams: [
      { key: 'dielectricConstant', label: '介电常数', unit: '', min: 1, max: 10, step: 0.1, default: 3.5, affects: ['capacitance', 'energy'], textbookRef: 'p58-fig3.2' },
      { key: 'plateArea', label: '极板面积', unit: 'cm²', min: 10, max: 500, step: 10, default: 100, affects: ['capacitance'], textbookRef: 'p57-fig3.1' },
      { key: 'plateDistance', label: '极板间距', unit: 'mm', min: 0.1, max: 10, step: 0.1, default: 1, affects: ['capacitance', 'breakdownVoltage'], textbookRef: 'p57-fig3.1' },
    ],
    extraTeachingSteps: [
      { step: 4, title: '介质影响实验', description: '更换不同介电常数介质，观察电容量变化', params: { capacitance: 100, resistance: 10, voltage: 6, mode: 0, dielectricConstant: 5, plateArea: 100, plateDistance: 1 } },
      { step: 5, title: '极板距离实验', description: '调整极板间距，验证电容量与距离成反比', params: { capacitance: 100, resistance: 10, voltage: 6, mode: 0, dielectricConstant: 3.5, plateArea: 100, plateDistance: 2 } },
      { step: 6, title: '击穿电压测试', description: '逐渐升高电压直到击穿，记录击穿场强', params: { capacitance: 100, resistance: 10, voltage: 20, mode: 0, dielectricConstant: 3.5, plateArea: 100, plateDistance: 0.5 } },
    ],
    extraQuestions: [
      { type: 'calculation', stem: '某平行板电容器极板面积 200cm²，间距 2mm，真空中电容量为多少？', answer: 'C = ε₀S/d = 8.85×10⁻¹² × 0.02 / 0.002 = 88.5pF', difficulty: 'medium' },
      { type: 'experiment', stem: '设计实验测定电容器介电常数，画出实验电路图', answer: '用已知电容并联法或谐振法测量，电路含信号发生器、示波器、已知电容、待测电容', difficulty: 'hard' },
    ],
    enhancedTextbookRef: {
      formulas: ['C = ε₀εᵣS/d', 'q = Q(1-e^(-t/RC))', 'q = Qe^(-t/RC)', 'U = Q/C', 'W = ½CU²'],
      experiments: ['电容器充放电实验', '介电常数测定实验', '电容器击穿实验'],
      commonMistakes: ['混淆充放电时间常数公式', '忽略介质对电容量的影响', '单位换算错误（μF ↔ F）'],
      examPoints: ['RC电路时间常数', '电容器储能计算', '介质极化机制', '串并联电容等效电容'],
    }
  },
  
  'rate-step': {
    extraParams: [
      { key: 'catalyst', label: '催化剂种类', unit: '', min: 0, max: 3, step: 1, default: 0, affects: ['rateConstant', 'activationEnergy'], textbookRef: 'p112-fig5.8' },
      { key: 'concentrationB', label: '反应物B浓度', unit: 'mol/L', min: 0.1, max: 5, step: 0.1, default: 1, affects: ['rate'], textbookRef: 'p110-fig5.6' },
      { key: 'pressure', label: '压强', unit: 'atm', min: 0.5, max: 10, step: 0.5, default: 1, affects: ['rateConstant'], textbookRef: 'p111-fig5.7' },
    ],
    extraTeachingSteps: [
      { step: 4, title: '催化剂作用演示', description: '加入不同催化剂对比反应速率变化', params: { k0: 1e13, ea: 75, temp: 298, c0: 1, time: 100, catalyst: 1, concentrationB: 1, pressure: 1 } },
      { step: 5, title: '浓度对速率影响', description: '改变反应物浓度，测定反应级数', params: { k0: 1e13, ea: 75, temp: 298, c0: 2, time: 100, catalyst: 0, concentrationB: 2, pressure: 1 } },
      { step: 6, title: '压强影响气相反应', description: '升高压强观察气相反应速率变化', params: { k0: 1e13, ea: 75, temp: 298, c0: 1, time: 100, catalyst: 0, concentrationB: 1, pressure: 5 } },
    ],
    extraQuestions: [
      { type: 'calculation', stem: '某反应在 300K 时 k=0.02 s⁻¹，Ea=50 kJ/mol，求 320K 时 k 值', answer: 'k₂ = k₁ exp[Ea/R(1/T₁-1/T₂)] = 0.02 × exp[50000/8.314×(1/300-1/320)] ≈ 0.067 s⁻¹', difficulty: 'medium' },
      { type: 'concept', stem: '为什么催化剂能改变反应速率但不改变平衡常数？', answer: '催化剂同时降低正逆反应活化能，加快达平衡速度，但ΔG不变，故K不变', difficulty: 'medium' },
    ],
    enhancedTextbookRef: {
      formulas: ['k = A·e^(-Ea/RT)', 'v = k[A]ˣ[B]ʸ', 'ln(k₂/k₁) = Ea/R(1/T₁-1/T₂)', 't₁/₂ = ln2/k'],
      experiments: ['碘化氢分解测速实验', '过氧化氢分解催化实验', '硫代硫酸钠酸解测速实验'],
      commonMistakes: ['混淆速率常数与速率', '忽略温度对k的指数影响', '反应级数与化学计量数混淆'],
      examPoints: ['阿伦尼乌斯方程应用', '反应级数确定', '催化剂作用机理', '温度系数计算'],
    }
  },

  'mitosis-step': {
    extraParams: [
      { key: 'cellType', label: '细胞类型', unit: '', min: 0, max: 2, step: 1, default: 0, affects: ['duration', 'chromosomeNumber'], textbookRef: 'p156-fig7.3' },
      { key: 'temperature', label: '培养温度', unit: '°C', min: 20, max: 40, step: 1, default: 37, affects: ['duration', 'errorRate'], textbookRef: 'p158-fig7.4' },
      { key: 'drugConcentration', label: '抑制剂浓度', unit: 'μM', min: 0, max: 10, step: 0.1, default: 0, affects: ['duration', 'arrestPhase'], textbookRef: 'p159-fig7.5' },
    ],
    extraTeachingSteps: [
      { step: 4, title: '不同细胞类型对比', description: '植物细胞与动物细胞有丝分裂差异', params: { templateLength: 20, speed: 10, cellType: 1, temperature: 37, drugConcentration: 0 } },
      { step: 5, title: '温度对分裂速率影响', description: '低温延长分裂周期，高温增加错误率', params: { templateLength: 20, speed: 10, cellType: 0, temperature: 25, drugConcentration: 0 } },
      { step: 6, title: '抗癌药物作用机制', description: '紫杉醇稳定微管、长春碱抑制微管聚合', params: { templateLength: 20, speed: 10, cellType: 0, temperature: 37, drugConcentration: 5 } },
    ],
    extraQuestions: [
      { type: 'concept', stem: '有丝分裂中期板形成的标志是什么？', answer: '染色体排列在细胞赤道面，着丝粒位于同一平面', difficulty: 'easy' },
      { type: 'experiment', stem: '设计实验观察洋葱根尖细胞有丝分裂，关键步骤有哪些？', answer: '取材→固定→水解→染色→压片→显微镜观察计数各期细胞', difficulty: 'medium' },
    ],
    enhancedTextbookRef: {
      formulas: ['分裂指数 = 分裂期细胞数/总细胞数 × 100%', '倍性变化: 2n→4n→2n'],
      experiments: ['洋葱根尖有丝分裂观察', '癌细胞分裂异常观察', '抗有丝分裂药物筛选'],
      commonMistakes: ['分不清后期与末期', '忽略间期DNA复制', '植物细胞无星体混淆'],
      examPoints: ['各期染色体形态', '分裂周期调控', '癌细胞特征', '减数分裂对比'],
    }
  },

  'tectonic-step': {
    extraParams: [
      { key: 'plateAge', label: '板块年龄', unit: 'Ma', min: 0, max: 200, step: 1, default: 50, affects: ['thickness', 'heatFlow'], textbookRef: 'p203-fig9.1' },
      { key: 'spreadingRate', label: '扩张速率', unit: 'cm/yr', min: 1, max: 20, step: 0.5, default: 5, affects: ['ridgeTopography', 'magmaticActivity'], textbookRef: 'p204-fig9.2' },
      { key: 'subductionAngle', label: '俯冲角度', unit: '°', min: 20, max: 90, step: 5, default: 45, affects: ['arcDistance', 'earthquakeDepth'], textbookRef: 'p205-fig9.3' },
    ],
    extraTeachingSteps: [
      { step: 4, title: '洋中脊形态演化', description: '快慢扩张脊形态差异（轴向谷 vs 轴向隆起）', params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: 0, pointLon: 0, plateAge: 10, spreadingRate: 15, subductionAngle: 45 } },
      { step: 5, title: '俯冲带火山弧位置', description: '俯冲角度决定火山弧距海沟距离', params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: 0, pointLon: 0, plateAge: 100, spreadingRate: 5, subductionAngle: 60 } },
      { step: 6, title: '转换断层地震分布', description: '转换断层浅源地震分布特征', params: { poleLat: 30, poleLon: 120, angularSpeed: 1, pointLat: 0, pointLon: 0, plateAge: 50, spreadingRate: 5, subductionAngle: 30 } },
    ],
    extraQuestions: [
      { type: 'calculation', stem: '某洋中脊半扩张速率 3cm/yr，1000万年形成多宽洋壳？', answer: '宽度 = 3cm/yr × 10⁷yr × 2 = 600km（双侧扩张）', difficulty: 'medium' },
      { type: 'concept', stem: '为什么转换断层不产生新地壳也不消耗地壳？', answer: '板块沿转换断层水平滑动，相对运动平行于边界，无汇聚张裂分量', difficulty: 'medium' },
    ],
    enhancedTextbookRef: {
      formulas: ['v = ωRsinΔ', '洋壳年龄 = 距离/扩张速率', '热流密度 ∝ 1/√年龄'],
      experiments: ['板块运动模拟实验', '地震波层析成像', '海底磁条纹测量'],
      commonMistakes: ['混淆全扩张与半扩张速率', '忽略欧拉极确定的非唯一性', '转换断层与张裂边界混淆'],
      examPoints: ['板块边界三类识别', '欧拉极计算', '海底扩张证据', '威尔逊循环'],
    }
  },

  'centripetal-step': {
    extraParams: [
      { key: 'radius', label: '回转半径', unit: 'm', min: 0.1, max: 10, step: 0.1, default: 1, affects: ['centripetalForce', 'period'], textbookRef: 'p45-fig2.8' },
      { key: 'angularVelocity', label: '角速度', unit: 'rad/s', min: 0.5, max: 20, step: 0.5, default: 5, affects: ['centripetalForce', 'linearVelocity'], textbookRef: 'p44-fig2.7' },
      { key: 'mass', label: '物体质量', unit: 'kg', min: 0.01, max: 5, step: 0.01, default: 0.5, affects: ['centripetalForce'], textbookRef: 'p44-fig2.7' },
    ],
    extraTeachingSteps: [
      { step: 4, title: '变半径匀速圆周运动', description: '拉绳改变半径，观察角速度变化（角动量守恒）', params: { mass: 0.5, radius: 0.5, angularVelocity: 10 } },
      { step: 5, title: '锥摆运动分析', description: '绳子与竖直夹角变化，分力求向心力', params: { mass: 0.5, radius: 1, angularVelocity: 5 } },
      { step: 6, title: '竖直平面圆周运动', description: '重力做功，速度变化，最低点张力最大', params: { mass: 0.5, radius: 1, angularVelocity: 8 } },
    ],
    extraQuestions: [
      { type: 'calculation', stem: '质量 0.2kg 小球绑绳子半径 0.8m 做水平面圆周运动，角速度 5rad/s，求绳张力', answer: 'F = mω²r = 0.2 × 25 × 0.8 = 4N', difficulty: 'easy' },
      { type: 'concept', stem: '为什么卫星绕地球运动不需要发动机持续推力？', answer: '万有引力提供向心力，做功为零，机械能守恒', difficulty: 'medium' },
    ],
    enhancedTextbookRef: {
      formulas: ['F = mω²r = mv²/r', 'v = ωr', 'T = 2π/ω', 'GMm/r² = mv²/r'],
      experiments: ['向心力演示仪实验', '锥摆周期测量', '竖直平面圆周运动最低点张力测量'],
      commonMistakes: ['向心力当作独立力种类', '混淆角速度与线速度', '竖直平面运动忽略重力分量'],
      examPoints: ['向心力公式应用', '角动量守恒', '天体运动', '临界条件问题'],
    }
  },

  'projectile-step': {
    extraParams: [
      { key: 'initialVelocity', label: '初速度', unit: 'm/s', min: 5, max: 50, step: 1, default: 20, affects: ['range', 'maxHeight', 'timeOfFlight'], textbookRef: 'p52-fig2.12' },
      { key: 'launchAngle', label: '发射角', unit: '°', min: 0, max: 90, step: 1, default: 45, affects: ['range', 'maxHeight', 'timeOfFlight'], textbookRef: 'p52-fig2.12' },
      { key: 'airResistance', label: '空气阻力系数', unit: '', min: 0, max: 1, step: 0.01, default: 0, affects: ['range', 'maxHeight', 'trajectory'], textbookRef: 'p53-fig2.13' },
      { key: 'height', label: '发射高度', unit: 'm', min: 0, max: 100, step: 1, default: 0, affects: ['range', 'timeOfFlight'], textbookRef: 'p51-fig2.11' },
    ],
    extraTeachingSteps: [
      { step: 4, title: '最佳发射角探究', description: '无阻力时 45° 射程最远，有阻力时最佳角 < 45°', params: { initialVelocity: 20, launchAngle: 45, airResistance: 0.1, height: 0 } },
      { step: 5, title: '平抛运动特殊情况', description: '发射角 0°，仅水平初速度', params: { initialVelocity: 15, launchAngle: 0, airResistance: 0, height: 20 } },
      { step: 6, title: '向上抛射与自由落体联系', description: '抛体运动可分解为水平匀速 + 竖直变速', params: { initialVelocity: 25, launchAngle: 60, airResistance: 0, height: 0 } },
    ],
    extraQuestions: [
      { type: 'calculation', stem: '初速度 30m/s，角度 30°，求射程、最大高度、飞行时间', answer: 'R = v₀²sin2θ/g = 900×sin60°/10 ≈ 77.9m, H = v₀²sin²θ/2g = 900×0.25/20 = 11.25m, T = 2v₀sinθ/g = 60×0.5/10 = 3s', difficulty: 'medium' },
      { type: 'concept', stem: '抛体运动最高点速度为零吗？加速度为零吗？', answer: '速度不为零（保留水平分量），加速度为 g 向下', difficulty: 'easy' },
    ],
    enhancedTextbookRef: {
      formulas: ['x = v₀cosθ·t', 'y = h + v₀sinθ·t - ½gt²', 'R = v₀²sin2θ/g', 'H = v₀²sin²θ/2g', 'T = 2v₀sinθ/g'],
      experiments: ['斜抛运动轨迹拍摄', '水平射程测定', '最大高度测量'],
      commonMistakes: ['最高点速度认为为零', '忽略发射高度影响', '空气阻力模型选择不当'],
      examPoints: ['射程公式推导', '轨迹方程', '最佳发射角', '平抛运动特例'],
    }
  },

  'equilibrium-step': {
    extraParams: [
      { key: 'initialA', label: 'A初始浓度', unit: 'mol/L', min: 0.1, max: 10, step: 0.1, default: 2, affects: ['equilibriumA', 'equilibriumB'], textbookRef: 'p50-fig2.3' },
      { key: 'initialB', label: 'B初始浓度', unit: 'mol/L', min: 0.1, max: 10, step: 0.1, default: 1, affects: ['equilibriumA', 'equilibriumB'], textbookRef: 'p50-fig2.3' },
      { key: 'volume', label: '容器体积', unit: 'L', min: 0.1, max: 10, step: 0.1, default: 1, affects: ['equilibriumConcentrations'], textbookRef: 'p51-fig2.4' },
      { key: 'inertGas', label: '惰性气体分压', unit: 'atm', min: 0, max: 5, step: 0.1, default: 0, affects: ['equilibriumShift'], textbookRef: 'p52-fig2.5' },
    ],
    extraTeachingSteps: [
      { step: 4, title: '改变浓度对平衡影响', description: '增加反应物浓度，平衡正向移动', params: { temperature: 298, pressure: 1, initialA: 3, initialB: 1, volume: 1, inertGas: 0 } },
      { step: 5, title: '改变压强/体积影响', description: '气相反应减小体积，平衡向气体摩尔数少方向移动', params: { temperature: 298, pressure: 5, initialA: 2, initialB: 1, volume: 0.5, inertGas: 0 } },
      { step: 6, title: '惰性气体作用对比', description: '定压加惰性气体 vs 定容加惰性气体', params: { temperature: 298, pressure: 1, initialA: 2, initialB: 1, volume: 1, inertGas: 2 } },
      { step: 7, title: '温度对平衡常数影响', description: '吸热反应升温 K 增大，放热反应升温 K 减小', params: { temperature: 400, pressure: 1, initialA: 2, initialB: 1, volume: 1, inertGas: 0 } },
    ],
    extraQuestions: [
      { type: 'calculation', stem: '2A(g)⇌B(g)，平衡时 c(A)=0.5, c(B)=0.2，求 Kc', answer: 'Kc = c(B)/c(A)² = 0.2/0.25 = 0.8', difficulty: 'easy' },
      { type: 'concept', stem: '为什么催化剂不改变化学平衡状态？', answer: '催化剂同等程度降低正逆反应活化能，加快达平衡速率，不改变ΔG和K', difficulty: 'medium' },
      { type: 'comprehensive', stem: 'N₂+3H₂⇌2NH₃ ΔH<0，如何提高氨合成转化率？', answer: '升高压强、降低温度（需催化剂）、连续分离产物、过量氮氢比', difficulty: 'hard' },
    ],
    enhancedTextbookRef: {
      formulas: ['Kc = [C]ᶜ[D]ᵈ/[A]ᵃ[B]ᵇ', 'Kp = Kc(RT)^Δn', 'Qc 判断平衡移动方向'],
      experiments: ['氢碘酸分解平衡实验', '铁离子与硫氰酸根平衡移动', '氨合成工业条件优化'],
      commonMistakes: ['混淆 Kc 与 Kp', '忽略纯固体纯液体不写入 K 表达式', '勒夏特列原理机械套用'],
      examPoints: ['平衡常数计算', '平衡移动判断', '工业合成优化', '电离平衡/水解平衡'],
    }
  },

  'enzyme-step': {
    extraParams: [
      { key: 'substrateConcentration', label: '底物浓度', unit: 'mM', min: 0.1, max: 100, step: 0.1, default: 10, affects: ['reactionRate'], textbookRef: 'p158-fig7.4' },
      { key: 'enzymeConcentration', label: '酶浓度', unit: 'μg/mL', min: 0.1, max: 10, step: 0.1, default: 1, affects: ['Vmax'], textbookRef: 'p157-fig7.3' },
      { key: 'pH', label: 'pH值', unit: '', min: 1, max: 14, step: 0.1, default: 7, affects: ['activity'], textbookRef: 'p159-fig7.5' },
      { key: 'inhibitorType', label: '抑制剂类型', unit: '', min: 0, max: 3, step: 1, default: 0, affects: ['Km', 'Vmax'], textbookRef: 'p160-fig7.6' },
      { key: 'inhibitorConcentration', label: '抑制剂浓度', unit: 'μM', min: 0, max: 100, step: 1, default: 0, affects: ['apparentKm', 'apparentVmax'], textbookRef: 'p160-fig7.6' },
    ],
    extraTeachingSteps: [
      { step: 4, title: '米氏方程验证', description: '绘制 v-[S] 曲线，Lineweaver-Burk 双倒数图', params: { temperature: 37, pH: 7, substrateConcentration: 10, enzymeConcentration: 1, inhibitorType: 0, inhibitorConcentration: 0 } },
      { step: 5, title: '竞争性抑制机制', description: '抑制剂与底物竞争活性中心，Km 增大，Vmax 不变', params: { temperature: 37, pH: 7, substrateConcentration: 10, enzymeConcentration: 1, inhibitorType: 1, inhibitorConcentration: 10 } },
      { step: 6, title: '非竞争性抑制机制', description: '抑制剂结合别构位点，Vmax 减小，Km 不变', params: { temperature: 37, pH: 7, substrateConcentration: 10, enzymeConcentration: 1, inhibitorType: 2, inhibitorConcentration: 10 } },
      { step: 7, title: 'pH 最适值探究', description: '不同酶最适 pH 差异（胃蛋白酶 pH 1.5-2.5，胰蛋白酶 pH 7.5-8.5）', params: { temperature: 37, pH: 2, substrateConcentration: 10, enzymeConcentration: 1, inhibitorType: 0, inhibitorConcentration: 0 } },
    ],
    extraQuestions: [
      { type: 'calculation', stem: '某酶 Km=2mM, Vmax=100 μmol/min，[S]=4mM 时反应速率？', answer: 'v = Vmax[S]/(Km+[S]) = 100×4/(2+4) = 66.7 μmol/min', difficulty: 'medium' },
      { type: 'concept', stem: '为什么高温会使酶失活？', answer: '高温破坏蛋白质空间结构（变性），活性中心构象改变', difficulty: 'easy' },
      { type: 'comprehensive', stem: '某代谢途径末产物抑制第一步关键酶，属于什么调节？', answer: '负反馈调节/别构调节', difficulty: 'medium' },
    ],
    enhancedTextbookRef: {
      formulas: ['v = Vmax[S]/(Km+[S])', '1/v = (Km/Vmax)(1/[S]) + 1/Vmax', '竞争性: Km↑ Vmax→; 非竞争性: Km→ Vmax↓'],
      experiments: ['过氧化氢酶分解 H₂O₂', '淀粉酶水解淀粉', '抑制剂类型判断实验'],
      commonMistakes: ['混淆 Km 与底物浓度', 'Lineweaver-Burk 图截距记反', '忽略酶浓度对 Vmax 影响'],
      examPoints: ['米氏方程应用', '酶抑制分类', '别构调节', '酶工程应用'],
    }
  },

  'water-cycle-step': {
    extraParams: [
      { key: 'solarRadiation', label: '太阳辐射强度', unit: 'W/m²', min: 100, max: 1400, step: 50, default: 340, affects: ['evaporationRate'], textbookRef: 'p78-fig4.1' },
      { key: 'surfaceType', label: '下垫面类型', unit: '', min: 0, max: 4, step: 1, default: 1, affects: ['runoffCoefficient', 'infiltrationRate'], textbookRef: 'p79-fig4.2' },
      { key: 'windSpeed', label: '风速', unit: 'm/s', min: 0, max: 30, step: 1, default: 5, affects: ['evaporationRate', 'transportRate'], textbookRef: 'p80-fig4.3' },
      { key: 'humidity', label: '相对湿度', unit: '%', min: 0, max: 100, step: 1, default: 60, affects: ['evaporationRate', 'condensationRate'], textbookRef: 'p80-fig4.3' },
      { key: 'temperature', label: '气温', unit: '°C', min: -20, max: 50, step: 1, default: 20, affects: ['saturationVaporPressure', 'evaporationRate'], textbookRef: 'p79-fig4.2' },
    ],
    extraTeachingSteps: [
      { step: 4, title: '蒸发-蒸腾对比', description: '海洋蒸发 vs 陆地蒸腾，水汽来源分析', params: { solarRadiation: 340, surfaceType: 0, windSpeed: 5, humidity: 60, temperature: 20 } },
      { step: 5, title: '水汽输送与降水', description: '季风环流、锋面抬升、地形雨形成机制', params: { solarRadiation: 340, surfaceType: 2, windSpeed: 10, humidity: 80, temperature: 25 } },
      { step: 6, title: '径流汇集过程', description: '地表径流、地下径流、河网汇流时间', params: { solarRadiation: 200, surfaceType: 3, windSpeed: 3, humidity: 70, temperature: 15 } },
      { step: 7, title: '人类活动影响', description: '水库拦蓄、地下水超采、城市化下垫面改变', params: { solarRadiation: 340, surfaceType: 4, windSpeed: 5, humidity: 50, temperature: 22 } },
    ],
    extraQuestions: [
      { type: 'calculation', stem: '某流域年降水 1000mm，蒸发 600mm，径流系数多少？', answer: '径流深度 = 400mm，径流系数 = 400/1000 = 0.4', difficulty: 'medium' },
      { type: 'concept', stem: '为什么说水循环是地球表层物质循环的核心？', answer: '水是溶剂、运载介质、参与风化沉积、调节气候、维持生命', difficulty: 'medium' },
      { type: 'comprehensive', stem: '某地区地下水位持续下降，可能原因及对策？', answer: '超采、植被破坏、硬化地面减少补给 → 人工补给、节水灌溉、植被恢复', difficulty: 'hard' },
    ],
    enhancedTextbookRef: {
      formulas: ['水平衡: P = E + R + ΔS', '蒸发公式: E = f(Rₙ, u, eₛ-eₐ)', '径流模数: M = R/A'],
      experiments: ['蒸发皿观测', '渗透实验', '流域水文模型模拟'],
      commonMistakes: ['混淆蒸发与蒸腾', '忽略地下水循环', '水汽输送方向判断错误'],
      examPoints: ['水循环环节', '水文要素观测', '流域水文特征', '水资源合理利用'],
    }
  },

  'accel-force-step': {
    extraParams: [
      { key: 'force', label: '外力大小', unit: 'N', min: 0, max: 100, step: 1, default: 10, affects: ['acceleration'], textbookRef: 'p44-fig2.7' },
      { key: 'mass', label: '物体质量', unit: 'kg', min: 0.1, max: 20, step: 0.1, default: 2, affects: ['acceleration'], textbookRef: 'p44-fig2.7' },
      { key: 'friction', label: '摩擦力', unit: 'N', min: 0, max: 50, step: 1, default: 0, affects: ['netForce', 'acceleration'], textbookRef: 'p45-fig2.8' },
      { key: 'angle', label: '施力角度', unit: '°', min: 0, max: 90, step: 1, default: 0, affects: ['horizontalForce', 'normalForce'], textbookRef: 'p46-fig2.9' },
    ],
    extraTeachingSteps: [
      { step: 4, title: '摩擦力影响下的运动', description: '克服静摩擦后滑动，动摩擦恒定', params: { force: 20, mass: 2, friction: 5, angle: 0 } },
      { step: 5, title: '斜面运动分析', description: '重力分解，法向力变化，摩擦力随法向力变化', params: { force: 0, mass: 2, friction: 2, angle: 30 } },
      { step: 6, title: '传送带问题', description: '相对运动、摩擦做功、能量转化', params: { force: 10, mass: 1, friction: 3, angle: 0 } },
      { step: 7, title: '超重与失重', description: '电梯加速上升/下降时视重变化', params: { force: 15, mass: 2, friction: 0, angle: 90 } },
    ],
    extraQuestions: [
      { type: 'calculation', stem: '5kg 物体受 30N 水平拉力，动摩擦因数 0.2，求加速度', answer: 'f = μmg = 0.2×5×10 = 10N, a = (30-10)/5 = 4m/s²', difficulty: 'medium' },
      { type: 'concept', stem: '为什么说摩擦力既阻碍运动又产生运动？', answer: '阻碍相对运动趋势；汽车靠静摩擦力前进、传送带靠摩擦带动物体', difficulty: 'medium' },
    ],
    enhancedTextbookRef: {
      formulas: ['F = ma', 'f = μN', '合力 = ΣF', '功-能定理: W = ΔEk'],
      experiments: ['滑块加速度测量', '斜面摩擦因数测定', '阿特ву德机验证牛二'],
      commonMistakes: ['受力分析漏力、画错力', '静摩擦与动摩擦混用', '合力方向与加速度方向不一致'],
      examPoints: ['受力分析规范', '牛二定律应用', '摩擦力专题', '传送带/超重失重'],
    }
  },
};

// 应用增强内容到所有知识点
async function expandAll() {
  const points = fs.readdirSync(contentDir).filter(d => fs.statSync(path.join(contentDir, d)).isDirectory());
  
  console.log(`🔍 发现 ${points.length} 个知识点目录`);
  let expanded = 0;

  for (const point of points) {
    const pointDir = path.join(contentDir, point);
    const enhancement = enhancements[point];
    
    if (!enhancement) {
      console.log(`⏭️  ${point}: 无预设增强，跳过`);
      continue;
    }

    try {
      // 1. 扩充 params.schema.json
      const paramsPath = path.join(pointDir, 'params.schema.json');
      if (fs.existsSync(paramsPath)) {
        const params = JSON.parse(fs.readFileSync(paramsPath, 'utf-8'));
        // 检查是否已有增强参数
        const existingKeys = new Set(params.map((p: any) => p.key));
        const newParams = enhancement.extraParams.filter(p => !existingKeys.has(p.key));
        if (newParams.length > 0) {
          const merged = [...params, ...newParams];
          fs.writeFileSync(paramsPath, JSON.stringify(merged, null, 2));
          console.log(`✅ ${point}: params +${newParams.length} 个参数`);
        }
      }

      // 2. 扩充 teaching-script.json
      const scriptPath = path.join(pointDir, 'teaching-script.json');
      if (fs.existsSync(scriptPath)) {
        const script = JSON.parse(fs.readFileSync(scriptPath, 'utf-8'));
        const existingSteps = new Set(script.map((s: any) => s.step));
        const newSteps = enhancement.extraTeachingSteps.filter(s => !existingSteps.has(s.step));
        if (newSteps.length > 0) {
          const merged = [...script, ...newSteps].sort((a, b) => a.step - b.step);
          fs.writeFileSync(scriptPath, JSON.stringify(merged, null, 2));
          console.log(`✅ ${point}: teaching-script +${newSteps.length} 步骤`);
        }
      }

      // 3. 扩充 questions.json
      const questionsPath = path.join(pointDir, 'questions.json');
      if (fs.existsSync(questionsPath)) {
        const questions = JSON.parse(fs.readFileSync(questionsPath, 'utf-8'));
        const existingStems = new Set(questions.map((q: any) => q.stem));
        const newQuestions = enhancement.extraQuestions.filter(q => !existingStems.has(q.stem));
        if (newQuestions.length > 0) {
          const merged = [...questions, ...newQuestions];
          fs.writeFileSync(questionsPath, JSON.stringify(merged, null, 2));
          console.log(`✅ ${point}: questions +${newQuestions.length} 题`);
        }
      }

      // 4. 增强 textbook-ref.json
      const textbookPath = path.join(pointDir, 'textbook-ref.json');
      if (fs.existsSync(textbookPath)) {
        const textbook = JSON.parse(fs.readFileSync(textbookPath, 'utf-8'));
        const enhanced = { ...textbook, ...enhancement.enhancedTextbookRef };
        fs.writeFileSync(textbookPath, JSON.stringify(enhanced, null, 2));
        console.log(`✅ ${point}: textbook-ref 增强公式/实验/易错点/考点`);
      }

      expanded++;
    } catch (err) {
      console.error(`❌ ${point}: 扩充失败`, err);
    }
  }

  console.log(`\n🎉 完成！成功拓充 ${expanded} 个知识点`);
}

expandAll().catch(console.error);
