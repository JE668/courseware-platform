/**
 * english 课件内核 — Passive Voice
 * 教材：人教版·英语 语态 Passive Voice
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "tense",
    "label": "时态",
    "unit": "开关(0-3)",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "beForm",
      "correctness"
    ],
    "description": "一般现在/一般过去/现在完成/将来",
    "isAdvanced": false
  },
  {
    "key": "voice",
    "label": "语态",
    "unit": "开关(0-1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "correctness"
    ],
    "description": "0主动/1被动",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "beForm",
    "label": "be 动词形式",
    "unit": "无量纲",
    "description": "随时态变化的 be",
    "precision": 0,
    "isDerived": true
  },
  {
    "key": "correctness",
    "label": "转换正确度",
    "unit": "无量纲",
    "description": "be + 过去分词",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 9,
  "semester": 1,
  "subject": "english",
  "chapter": "语态",
  "chapterTitle": "语态",
  "section": "被动语态",
  "sectionTitle": "Passive Voice",
  "page": 1,
  "quote": "什么时候该把动作的承受者放到句子前面？",
  "edition": "人教版·英语",
  "sceneType": "structure-tree"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const passivevoiceKernel: SimKernel = {
  id: "passive-voice",
  subject: "english" as never,
  grade: 9 as never,
  semester: 1,
  title: "Passive Voice",
  description: "什么时候该把动作的承受者放到句子前面？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
