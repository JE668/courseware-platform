/**
 * chinese 课件内核 — 苏轼
 * 教材：人教版·语文 宋词 苏轼
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "stage",
    "label": "情感阶段",
    "unit": "开关(0-3)",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "mood",
      "broadminded"
    ],
    "description": "遇雨/无惧/回望/超脱",
    "isAdvanced": false
  },
  {
    "key": "intensity",
    "label": "情感强度",
    "unit": "无量纲",
    "min": 0,
    "max": 1,
    "step": 0.1,
    "default": 0.5,
    "affects": [
      "mood"
    ],
    "description": "情感浓淡",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "mood",
    "label": "情绪值",
    "unit": "无量纲",
    "description": "从狼狈到从容",
    "precision": 2,
    "isDerived": true
  },
  {
    "key": "broadminded",
    "label": "旷达度",
    "unit": "无量纲",
    "description": "超然物外的程度",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 10,
  "semester": 1,
  "subject": "chinese",
  "chapter": "古代诗词",
  "chapterTitle": "宋词",
  "section": "定风波",
  "sectionTitle": "苏轼",
  "page": 1,
  "quote": "一场雨，怎么写出\"也无风雨也无晴\"的旷达？",
  "edition": "人教版·语文",
  "sceneType": "concept-map"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const cipaidingfengboKernel: SimKernel = {
  id: "cipai-dingfengbo",
  subject: "chinese" as never,
  grade: 10 as never,
  semester: 1,
  title: "苏轼",
  description: "一场雨，怎么写出\"也无风雨也无晴\"的旷达？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
