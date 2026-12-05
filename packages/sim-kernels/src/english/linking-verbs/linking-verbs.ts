/**
 * english 课件内核 — Linking Verbs
 * 教材：人教版·英语 动词分类 Linking Verbs
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "verb",
    "label": "系动词类型",
    "unit": "开关(0-3)",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "predicative",
      "correctness"
    ],
    "description": "be/become/look/sound",
    "isAdvanced": false
  },
  {
    "key": "complement",
    "label": "表语形式",
    "unit": "开关(0-2)",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "correctness"
    ],
    "description": "形容词/名词/介词短语",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "predicative",
    "label": "表语特征",
    "unit": "无量纲",
    "description": "说明主语状态",
    "precision": 2,
    "isDerived": true
  },
  {
    "key": "correctness",
    "label": "搭配正确度",
    "unit": "无量纲",
    "description": "系表结构是否正确",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 8,
  "semester": 1,
  "subject": "english",
  "chapter": "动词",
  "chapterTitle": "动词分类",
  "section": "系动词",
  "sectionTitle": "Linking Verbs",
  "page": 1,
  "quote": "为什么 be / become / look 后面接的是\"表语\"而不是宾语？",
  "edition": "人教版·英语",
  "sceneType": "text-cloud"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const linkingverbsKernel: SimKernel = {
  id: "linking-verbs",
  subject: "english" as never,
  grade: 8 as never,
  semester: 1,
  title: "Linking Verbs",
  description: "为什么 be / become / look 后面接的是\"表语\"而不是宾语？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
