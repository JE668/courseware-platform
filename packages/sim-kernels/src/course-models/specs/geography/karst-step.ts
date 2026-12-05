/**
 * 课件规格 · karst-step（喀斯特地貌的形成与识别） --------------------------------------------------------
 * 教材：人教版必修第一册 · 第四章第一节「常见地貌类型」中的「喀斯特地貌」（p.66–69）
 * 公式原文（铜匠模型 p_，常量 Dp=20, ku=1400, Nu=18, kp=0.02, Fu=5, Uu=5）：
 *   溶蚀速率 rate = 20 · (rain/1400) · (1 + 0.02·(temp − 18))   mm/ka
 *   阶段表 Vi（stage 0..5）：S=累积溶蚀深度 m、R=地表起伏 m、F=残余岩体占比
 *     {S:4,R:1,F:1} {S:14,R:6,F:.85} {S:32,R:24,F:.65} {S:58,R:42,F:.45} {S:88,R:30,F:.25} {S:120,R:12,F:.1}
 *   tStage = S·1000 / rate   （万年）
 *   石钟乳长度 L1 = min(5·years, caveH·100)；石笋长度 L2 = min(5·years, caveH·100)
 *   石钟乳顶端 z1 = caveH − L1/100；石笋顶端 z2 = L2/100；成柱时间 = caveH·100/(Fu+Uu)  万年
 * 标定原文：
 *   默认（rain=1400, temp=18）：溶蚀速率 20.0 mm/ka；到达溶沟 20.0 万年、洼地 70.0 万年、峰林 210.0 万年；
 *   降水 1400 → 600：速率 20.0 → 8.6 mm/ka，到达峰林 290.0 → 676.7 万年；
 *   洞高 12 m，堆积 20 万年 → 石钟乳 10.0 m、顶端 2 m、石笋 10.0 m、顶端 10 m，已成石柱；
 *   达标：阶段＝峰林（起伏 42 m、残余 45 %）、堆积 12 万年 → 各 6 m、已成石柱。
 */
import type { CourseSpec } from '../../spec';

export const karstStepSpec: CourseSpec = {
  id: 'karst-step',
  title: '喀斯特地貌的形成与识别',
  constants: {
    RATE_BASE: 20,     // 基准溶蚀速率 mm/ka（rain=1400, temp=18）
    RAIN_REF: 1400,
    TEMP_REF: 18,
    TEMP_K: 0.02,
    STALA_K: 5,        // 石钟乳/石笋 沉积速率 m/万年
    SPELEO_DEPTH: 100, // 洞深单位换算
  },
  tables: {
    // stage 0..5：溶蚀深度 S(m)、地表起伏 R(m)、残余岩体占比 F
    VS: [4, 14, 32, 58, 88, 120],
    VR: [1, 6, 24, 42, 30, 12],
    VF: [1, 0.85, 0.65, 0.45, 0.25, 0.1],
  },
  observables: {
    h_stage: { expr: 'clamp(round(stage),0,5)', label: '演化阶段' },
    denud: {
      expr: 'VS[h_stage]',
      label: '累积溶蚀深度',
      unit: 'm',
      desc: '从原始可溶岩面被溶蚀掉的总厚度',
      precision: 1,
    },
    relief: {
      expr: 'VR[h_stage]',
      label: '地表起伏',
      unit: 'm',
      desc: '溶沟 1 → 洼地 6 → 峰丛 24 → 峰林 42（峰值）→ 孤峰 30 → 残丘 12',
      precision: 1,
    },
    h_F: { expr: 'VF[h_stage]', label: '残余岩体占比' },
    h_rate: { expr: 'RATE_BASE*(rain/RAIN_REF)*(1+TEMP_K*(temp-TEMP_REF))', label: '溶蚀速率 mm/ka' },
    tStage: {
      expr: 'VS[h_stage]*1000/h_rate',
      label: '到达当前阶段时间',
      unit: '万年',
      desc: 'tStage = S·1000/rate；降水减少、温度降低都会拖慢溶蚀',
      precision: 1,
    },
    h_L1: { expr: 'min(STALA_K*years, caveH*SPELEO_DEPTH)', label: '石钟乳长度（×100 缩放）' },
    h_L2: { expr: 'min(STALA_K*years, caveH*SPELEO_DEPTH)', label: '石笋长度（×100 缩放）' },
    cave: {
      expr: '(caveH-h_L1/SPELEO_DEPTH)',
      label: '石钟乳顶端到洞顶距离',
      unit: 'm',
      desc: '从洞顶向下延伸的石钟乳顶端位置；等于石笋顶端时已成石柱',
      precision: 2,
    },
  },
  events: [
    { key: 'pillar', expr: '(h_L1+h_L2>=caveH*SPELEO_DEPTH-1e-9)', threshold: 1, type: 'phase_change', message: '石钟乳与石笋相接，已成石柱；时间 = caveH·100/(5+5) 万年' },
    { key: 'peakForest', expr: '(h_stage==3)', threshold: 1, type: 'phase_change', message: '峰林阶段：地表起伏达到峰值 42 m、残余岩体 45 %' },
    { key: 'slowKarst', expr: '(rain<=800)', threshold: 1, type: 'threshold', message: '降水稀少：溶蚀速率下降到 20·(800/1400) ≈ 11.4 mm/ka 以下' },
  ],
  warnings: [
    '溶蚀速率 20 mm/ka 是课件设定值（基准降水 1400 mm、年均温 18 ℃）。',
    '石钟乳/石笋沉积速率 5 m/万年也是课件设定值，仅作演示。',
  ],
};
