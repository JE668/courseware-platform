/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：galvanic-step — 原电池：单液到双液
 * 教材：人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理 第4章 化学反应与电能 · 第1节 原电池（p.96）
 * 溯源引用：电子流出的一极是负极
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "c",
    "label": "电解质浓度",
    "unit": "mol/L",
    "min": 0.05,
    "max": 1,
    "step": 0.05,
    "default": 0.5,
    "affects": [
      "I",
      "emf",
      "dir",
      "eta"
    ],
    "description": "铜匠中控台滑块「电解质浓度」",
    "isAdvanced": false
  },
  {
    "key": "t",
    "label": "通电时间",
    "unit": "min",
    "min": 0,
    "max": 30,
    "step": 1,
    "default": 0,
    "affects": [
      "I",
      "emf",
      "dir",
      "eta"
    ],
    "description": "铜匠中控台滑块「通电时间」",
    "isAdvanced": false
  },
  {
    "key": "dual",
    "label": "装置",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "I",
      "emf",
      "dir",
      "eta"
    ],
    "description": "铜匠中控台开关「装置」",
    "isAdvanced": false
  },
  {
    "key": "bridge",
    "label": "盐桥",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "I",
      "emf",
      "dir",
      "eta"
    ],
    "description": "铜匠中控台开关「盐桥」",
    "isAdvanced": false
  },
  {
    "key": "closed",
    "label": "导线",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "I",
      "emf",
      "dir",
      "eta"
    ],
    "description": "铜匠中控台开关「导线」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "I",
    "label": "电流表读数 I",
    "unit": "A",
    "description": "主观测量：电流表读数 I",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "emf",
    "label": "电动势 E",
    "unit": "J",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dir",
    "label": "电子流向",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "eta",
    "label": "Zn 直接反应",
    "unit": "无量纲",
    "description": "测量口径：示意",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "chemistry",
  chapter: "第4章",
  chapterTitle: "化学反应与电能",
  section: "第1节",
  sectionTitle: "原电池",
  page: 96,
  figure: undefined,
  quote: "电子流出的一极是负极",
  edition: "人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const galvanicstepKernel: SimKernel = {
  id: "galvanic-step",
  subject: "chemistry",
  grade: 11,
  semester: 1,
  title: "原电池：单液到双液",
  description: "原理与现象 | Zn − 2e⁻ = Zn²⁺ · 电子从负极经导线到正极 · 盐桥补离子通路 | 同一杯稀硫酸里已经有电流了，为什么还要换成两杯、再加一根盐桥？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
