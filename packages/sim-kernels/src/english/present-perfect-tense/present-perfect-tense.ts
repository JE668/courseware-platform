/**
 * english 课件内核 — Present Perfect
 * 教材：人教版·英语 时态 Present Perfect
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "subject",
    "label": "主语人称",
    "unit": "开关(0-2)",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "auxVerb",
      "correctness"
    ],
    "description": "I/He/They",
    "isAdvanced": false
  },
  {
    "key": "verbType",
    "label": "动词类型",
    "unit": "开关(0-2)",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "correctness"
    ],
    "description": "规则/不规则/状态",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "auxVerb",
    "label": "助动词形式",
    "unit": "无量纲",
    "description": "have/has",
    "precision": 0,
    "isDerived": true
  },
  {
    "key": "correctness",
    "label": "结构正确度",
    "unit": "无量纲",
    "description": "have/has + 过去分词",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 8,
  "semester": 1,
  "subject": "english",
  "chapter": "动词时态",
  "chapterTitle": "时态",
  "section": "现在完成时",
  "sectionTitle": "Present Perfect",
  "page": 1,
  "quote": "\"已经做过\"和\"做过但强调现在结果\"，英文为什么用两个不同时态？",
  "edition": "人教版·英语",
  "sceneType": "structure-tree"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const presentperfecttenseKernel: SimKernel = {
  id: "present-perfect-tense",
  subject: "english" as never,
  grade: 8 as never,
  semester: 1,
  title: "Present Perfect",
  description: "\"已经做过\"和\"做过但强调现在结果\"，英文为什么用两个不同时态？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
