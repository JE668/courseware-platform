/**
 * english 课件内核 — Attributive Clause
 * 教材：人教版·英语 复合句 Attributive Clause
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "antecedent",
    "label": "先行词类型",
    "unit": "开关(0-3)",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "relPronoun",
      "correctness"
    ],
    "description": "人/物/时间/地点",
    "isAdvanced": false
  },
  {
    "key": "role",
    "label": "关系词成分",
    "unit": "开关(0-2)",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "correctness"
    ],
    "description": "主语/宾语/所有格",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "relPronoun",
    "label": "关系词",
    "unit": "无量纲",
    "description": "who/which/that/whose",
    "precision": 0,
    "isDerived": true
  },
  {
    "key": "correctness",
    "label": "从句正确度",
    "unit": "无量纲",
    "description": "关系词选择是否恰当",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 9,
  "semester": 2,
  "subject": "english",
  "chapter": "从句",
  "chapterTitle": "复合句",
  "section": "定语从句",
  "sectionTitle": "Attributive Clause",
  "page": 1,
  "quote": "关系词 that / which / who 到底怎么选？",
  "edition": "人教版·英语",
  "sceneType": "structure-tree"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const attributiveclauseKernel: SimKernel = {
  id: "attributive-clause",
  subject: "english" as never,
  grade: 9 as never,
  semester: 2,
  title: "Attributive Clause",
  description: "关系词 that / which / who 到底怎么选？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
