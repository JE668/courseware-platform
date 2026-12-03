/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：ammonia-step — 氨的制备与性质（含喷泉实验）
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第二册 第5章 化工生产中的重要非金属元素 · 第2节 氮及其化合物（p.11）
 * 溯源引用：发生—净化—收集—尾气
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "tcol",
    "label": "收集时间",
    "unit": "min",
    "min": 0,
    "max": 10,
    "step": 0.5,
    "default": 10,
    "affects": [
      "phi",
      "h",
      "dp",
      "phen"
    ],
    "description": "铜匠中控台滑块「收集时间」",
    "isAdvanced": false
  },
  {
    "key": "heat",
    "label": "加热",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "phi",
      "h",
      "dp",
      "phen"
    ],
    "description": "铜匠中控台开关「加热」",
    "isAdvanced": false
  },
  {
    "key": "mouthDown",
    "label": "试管口",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "phi",
      "h",
      "dp",
      "phen"
    ],
    "description": "铜匠中控台开关「试管口」",
    "isAdvanced": false
  },
  {
    "key": "dry",
    "label": "干燥剂",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "phi",
      "h",
      "dp",
      "phen"
    ],
    "description": "铜匠中控台开关「干燥剂」",
    "isAdvanced": false
  },
  {
    "key": "collectDown",
    "label": "收集方式",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "phi",
      "h",
      "dp",
      "phen"
    ],
    "description": "铜匠中控台开关「收集方式」",
    "isAdvanced": false
  },
  {
    "key": "squirt",
    "label": "胶头滴管",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "phi",
      "h",
      "dp",
      "phen"
    ],
    "description": "铜匠中控台开关「胶头滴管」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "phi",
    "label": "瓶内氨的体积分数 φ",
    "unit": "%",
    "description": "主观测量：瓶内氨的体积分数 φ",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "h",
    "label": "喷泉高度 h",
    "unit": "m",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dp",
    "label": "压强差 Δp",
    "unit": "Pa",
    "description": "测量口径：示意读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "phen",
    "label": "喷泉液颜色",
    "unit": "无量纲",
    "description": "测量口径：教材：变红",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 2,
  subject: "chemistry",
  chapter: "第5章",
  chapterTitle: "化工生产中的重要非金属元素",
  section: "第2节",
  sectionTitle: "氮及其化合物",
  page: 11,
  figure: undefined,
  quote: "发生—净化—收集—尾气",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const ammoniastepKernel: SimKernel = {
  id: "ammonia-step",
  subject: "chemistry",
  grade: 10,
  semester: 2,
  title: "氨的制备与性质（含喷泉实验）",
  description: "原理与现象 | 2NH₄Cl + Ca(OH)₂ → 2NH₃↑ + CaCl₂ + 2H₂O · NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ | 一瓶氨气，凭什么能把烧杯里的水自己「吸」到瓶子里去？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
