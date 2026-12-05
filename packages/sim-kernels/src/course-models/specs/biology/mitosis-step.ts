/**
 * 课件规格 · mitosis-step（观察根尖分生区组织细胞的有丝分裂） --------------------------------------------
 * 教材：人教版 必修1 第六章第一节「细胞的增殖」（p.110、p.113、p.116）
 * 公式原文（铜匠模型）：
 *   各期时长 = 该期细胞数 ÷ 计数总数 × 12 h
 *   分生区细胞数：样本1 = {间期 45, 前期 3, 中期 1, 后期 0, 末期 1}；样本2 = {45, 2, 0, 1, 2}；伸长区 = 不分期
 *   染色体 / DNA / 染色单体（洋葱 8 对 = 16 条）：间期·前期·中期 = 16 / 32 / 32；后期·末期 = 32 / 32 / 0
 * 标定原文：
 *   取样框 50 个细胞 → 分裂期 5 个（10.0%）；两视野合计 100 个 → 间期 90、前期 5、中期 1、后期 1、末期 3
 *   折算：间期 10.8 h、前期 0.6 h、中期 0.12 h、后期 0.12 h、末期 0.36 h，分裂期合计 1.2 h
 *   40× 物镜 → 放大 400 倍 · 视场 450 µm
 * 建模说明：
 *   平台参数 stage 0–4 = 间期/前期/中期/后期/末期；view 0–2 = 样本1/样本2/伸长区；obj 0–2 = 4×/10×/40×。
 */
import type { CourseSpec } from '../../spec';

export const mitosisStepSpec: CourseSpec = {
  id: 'mitosis-step',
  title: '观察根尖分生区组织细胞的有丝分裂',
  constants: {
    CYCLE_MIN: 720,    // 细胞周期 12 h = 720 min
    CHROM_PRE: 16,     // 洋葱 8 对染色体
    CHROM_POST: 32,    // 后期着丝粒分裂后染色体数
    DNA_NUM: 32,       // 复制后 DNA 分子数
    SAMPLE1_I: 45, SAMPLE1_P: 3, SAMPLE1_M: 1, SAMPLE1_A: 0, SAMPLE1_T: 1,
    SAMPLE2_I: 45, SAMPLE2_P: 2, SAMPLE2_M: 0, SAMPLE2_A: 1, SAMPLE2_T: 2,
    VIEW1_TOTAL: 50, VIEW2_TOTAL: 50,
    FOV_BASE: 18000,   // 视场 μm 计算常数
  },
  observables: {
    h_view: { expr: '(view==1 ? 2 : (view==2 ? 3 : 1))', label: '当前视野编号' },
    h_I: { expr: '(h_view==1 ? SAMPLE1_I : (h_view==2 ? SAMPLE2_I : 0))', label: '当前视野间期细胞数' },
    h_P: { expr: '(h_view==1 ? SAMPLE1_P : (h_view==2 ? SAMPLE2_P : 0))', label: '当前视野前期细胞数' },
    h_M: { expr: '(h_view==1 ? SAMPLE1_M : (h_view==2 ? SAMPLE2_M : 0))', label: '当前视野中期细胞数' },
    h_A: { expr: '(h_view==1 ? SAMPLE1_A : (h_view==2 ? SAMPLE2_A : 0))', label: '当前视野后期细胞数' },
    h_T: { expr: '(h_view==1 ? SAMPLE1_T : (h_view==2 ? SAMPLE2_T : 0))', label: '当前视野末期细胞数' },
    h_total: { expr: '(h_I+nDiv+(h_view==3 ? 50 : 0))', label: '当前视野细胞总数' },
    h_sumP: { expr: '(SAMPLE1_P+SAMPLE2_P)', label: '两视野合计前期细胞数' },
    h_sumM: { expr: '(SAMPLE1_M+SAMPLE2_M)', label: '两视野合计中期细胞数' },
    h_sumA: { expr: '(SAMPLE1_A+SAMPLE2_A)', label: '两视野合计后期细胞数' },
    h_sumT: { expr: '(SAMPLE1_T+SAMPLE2_T)', label: '两视野合计末期细胞数' },
    h_sumDiv: { expr: '(h_sumP+h_sumM+h_sumA+h_sumT)', label: '两视野合计分裂期细胞数' },
    h_estIH: { expr: '((SAMPLE1_I+SAMPLE2_I)/100*12)', label: '间期时长 h' },
    h_estPH: { expr: '(h_sumP/100*12)', label: '前期时长 h' },
    h_estMH: { expr: '(h_sumM/100*12)', label: '中期时长 h' },
    h_estAH: { expr: '(h_sumA/100*12)', label: '后期时长 h' },
    h_estTH: { expr: '(h_sumT/100*12)', label: '末期时长 h' },
    h_estDivH: { expr: '(h_sumDiv/100*12)', label: '分裂期合计时长 h' },
    h_fov: { expr: 'round(FOV_BASE/(obj==0 ? 4 : (obj==1 ? 10 : 40)))', label: '视场 μm' },
    h_mag: { expr: '(obj==0 ? 40 : (obj==1 ? 100 : 400))', label: '放大倍数' },
    nDiv: {
      expr: '(h_P+h_M+h_A+h_T)',
      label: '分裂期细胞',
      unit: '个',
      desc: '当前视野中处于分裂期（前期+中期+后期+末期）的细胞个数；伸长区细胞伸长、不再分裂，读数为 0',
      precision: 0,
    },
    phase: {
      expr: '(stage==0 ? "间期" : (stage==1 ? "前期" : (stage==2 ? "中期" : (stage==3 ? "后期" : "末期"))))',
      label: '主角时期',
      unit: '无量纲',
      desc: '主角细胞所处的时期：间期 → 前期 → 中期 → 后期 → 末期',
    },
    chrom: {
      expr: '(stage<=2 ? CHROM_PRE : CHROM_POST)',
      label: '染色体数',
      unit: '条',
      desc: '洋葱体细胞 8 对 = 16 条；后期着丝粒分裂，姐妹染色单体分开，染色体数 16 → 32',
      precision: 0,
    },
    dna: {
      expr: 'DNA_NUM',
      label: 'DNA 数',
      unit: '个',
      desc: '间期复制后 DNA 分子数 32 个，后期与末期不再复制，数量不变',
      precision: 0,
    },
  },
  events: [
    {
      key: 'targetHit',
      expr: '((nDiv>=4)*(nDiv<=6))',
      threshold: 1,
      type: 'threshold',
      message: '分裂期细胞 4–6 个（占 50 个细胞的 8%–12%）：样本 1 与样本 2 都要记一行',
    },
    {
      key: 'viewSlip',
      expr: '(h_view==3)',
      threshold: 1,
      type: 'critical',
      message: '视野滑到伸长区：细胞变长、不再分裂（不分期），主读数掉到 0，要把视野移回分生区重记',
    },
    {
      key: 'anaphase',
      expr: '(stage==3)',
      threshold: 1,
      type: 'phase_change',
      message: '后期：着丝粒分裂，姐妹染色单体分开成为两条染色体（16 → 32 条），DNA 仍是 32 个',
    },
    {
      key: 'telophase',
      expr: '(stage==4)',
      threshold: 1,
      type: 'phase_change',
      message: '末期：赤道板位置出现细胞板，逐渐扩展成新的细胞壁，子细胞与亲代相同',
    },
  ],
  warnings: [
    '染色体数按洋葱体细胞 8 对 = 16 条计；DNA 数按复制后 32 个计。',
    '时长按 12 h 细胞周期折算：两视野合计 100 个细胞 → 间期 10.8 h，分裂期合计 1.2 h。',
  ],
};
