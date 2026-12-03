/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：mitosis-step — 观察根尖分生区组织细胞的有丝分裂
 * 教材：人教版(2019)·普通高中教科书·生物学 必修 1 分子与细胞 第6章 细胞的生命历程 · 第1节 细胞的增殖（p.110）
 * 溯源引用：放大 400 倍 · 视场 450 µm
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "stage",
    "label": "时期",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "nDiv",
      "phase",
      "chrom",
      "dna"
    ],
    "description": "铜匠中控台开关「时期」",
    "isAdvanced": false
  },
  {
    "key": "obj",
    "label": "物镜",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "nDiv",
      "phase",
      "chrom",
      "dna"
    ],
    "description": "铜匠中控台开关「物镜」",
    "isAdvanced": false
  },
  {
    "key": "view",
    "label": "视野",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "nDiv",
      "phase",
      "chrom",
      "dna"
    ],
    "description": "铜匠中控台开关「视野」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "nDiv",
    "label": "分裂期细胞",
    "unit": "无量纲",
    "description": "主观测量：分裂期细胞",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "phase",
    "label": "主角时期",
    "unit": "无量纲",
    "description": "测量口径：教材四期划分",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "chrom",
    "label": "染色体数",
    "unit": "无量纲",
    "description": "测量口径：洋葱 8 对",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dna",
    "label": "DNA 数",
    "unit": "无量纲",
    "description": "测量口径：间期复制后",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "biology",
  chapter: "第6章",
  chapterTitle: "细胞的生命历程",
  section: "第1节",
  sectionTitle: "细胞的增殖",
  page: 110,
  figure: undefined,
  quote: "放大 400 倍 · 视场 450 µm",
  edition: "人教版(2019)·普通高中教科书·生物学 必修 1 分子与细胞",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const mitosisstepKernel: SimKernel = {
  id: "mitosis-step",
  subject: "biology",
  grade: 10,
  semester: 1,
  title: "观察根尖分生区组织细胞的有丝分裂",
  description: "原理与现象 | 各期细胞数 ÷ 计数总数 × 12 h = 该期时长 | 一根洋葱根尖上，哪些细胞正在分裂？它们分裂一次各要多久？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
