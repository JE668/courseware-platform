/**
 * english 课件内核 — Prefixes
 * 教材：人教版·英语 构词法 Prefixes
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "prefix",
    "label": "前缀类型",
    "unit": "开关(0-3)",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "coverage",
      "meaningFlip"
    ],
    "description": "un-/re-/dis-/pre-",
    "isAdvanced": false
  },
  {
    "key": "root",
    "label": "词根",
    "unit": "开关(0-2)",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "coverage"
    ],
    "description": "常见词根",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "coverage",
    "label": "词汇覆盖率",
    "unit": "%",
    "description": "掌握该前缀可推断的词量",
    "precision": 2,
    "isDerived": true
  },
  {
    "key": "meaningFlip",
    "label": "意义反转度",
    "unit": "无量纲",
    "description": "是否改变词义极性",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 8,
  "semester": 2,
  "subject": "english",
  "chapter": "词汇",
  "chapterTitle": "构词法",
  "section": "前缀",
  "sectionTitle": "Prefixes",
  "page": 1,
  "quote": "认识几个前缀，为什么能猜出一大片生词的意思？",
  "edition": "人教版·英语",
  "sceneType": "text-cloud"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const wordformationprefixKernel: SimKernel = {
  id: "word-formation-prefix",
  subject: "english" as never,
  grade: 8 as never,
  semester: 2,
  title: "Prefixes",
  description: "认识几个前缀，为什么能猜出一大片生词的意思？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
