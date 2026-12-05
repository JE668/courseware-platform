/**
 * chinese 课件内核 — 范仲淹
 * 教材：人教版·语文 宋文 范仲淹
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "section",
    "label": "聚焦段落",
    "unit": "开关(0-3)",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "structureScore",
      "themeValue"
    ],
    "description": "叙事/写景/抒情/言志",
    "isAdvanced": false
  },
  {
    "key": "lens",
    "label": "分析视角",
    "unit": "开关(0-2)",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "themeValue"
    ],
    "description": "结构/语言/思想",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "structureScore",
    "label": "结构完整度",
    "unit": "无量纲",
    "description": "段落间的逻辑衔接",
    "precision": 2,
    "isDerived": true
  },
  {
    "key": "themeValue",
    "label": "主旨表达",
    "unit": "无量纲",
    "description": "先忧后乐的思想高度",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 9,
  "semester": 1,
  "subject": "chinese",
  "chapter": "古代散文",
  "chapterTitle": "宋文",
  "section": "岳阳楼记",
  "sectionTitle": "范仲淹",
  "page": 1,
  "quote": "这篇散文是怎么从\"景\"走到\"情\"再到\"志\"的？",
  "edition": "人教版·语文",
  "sceneType": "structure-tree"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const yueyangloustructureKernel: SimKernel = {
  id: "yueyang-lou-structure",
  subject: "chinese" as never,
  grade: 9 as never,
  semester: 1,
  title: "范仲淹",
  description: "这篇散文是怎么从\"景\"走到\"情\"再到\"志\"的？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
