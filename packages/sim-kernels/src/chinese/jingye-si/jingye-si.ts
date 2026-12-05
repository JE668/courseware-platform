/**
 * chinese 课件内核 — 李白
 * 教材：人教版·语文 唐诗 李白
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "focus",
    "label": "聚焦意象",
    "unit": "开关(0-3)",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "connection",
      "emotion"
    ],
    "description": "0月光/1霜/2明月/3故乡",
    "isAdvanced": false
  },
  {
    "key": "depth",
    "label": "联想深度",
    "unit": "层",
    "min": 1,
    "max": 4,
    "step": 1,
    "default": 2,
    "affects": [
      "connection"
    ],
    "description": "意象链展开层数",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "connection",
    "label": "意象关联强度",
    "unit": "无量纲",
    "description": "意象之间的情感联结",
    "precision": 2,
    "isDerived": true
  },
  {
    "key": "emotion",
    "label": "思乡情感值",
    "unit": "无量纲",
    "description": "意象承载的思乡程度",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 7,
  "semester": 1,
  "subject": "chinese",
  "chapter": "古代诗歌",
  "chapterTitle": "唐诗",
  "section": "静夜思",
  "sectionTitle": "李白",
  "page": 1,
  "quote": "一首二十字的小诗，为什么能让人想家？意象是怎么串起来的？",
  "edition": "人教版·语文",
  "sceneType": "concept-map"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const jingyesiKernel: SimKernel = {
  id: "jingye-si",
  subject: "chinese" as never,
  grade: 7 as never,
  semester: 1,
  title: "李白",
  description: "一首二十字的小诗，为什么能让人想家？意象是怎么串起来的？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
