/**
 * english 课件内核 — Conditionals
 * 教材：人教版·英语 复合句 Conditionals
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "conditionalType",
    "label": "条件句类型",
    "unit": "开关(0-2)",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "verbForm",
      "correctness"
    ],
    "description": "真实/虚拟现在/虚拟过去",
    "isAdvanced": false
  },
  {
    "key": "clause",
    "label": "从句位置",
    "unit": "开关(0-1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "correctness"
    ],
    "description": "if 在前/在后",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "verbForm",
    "label": "动词形式",
    "unit": "无量纲",
    "description": "对应类型的谓语形式",
    "precision": 0,
    "isDerived": true
  },
  {
    "key": "correctness",
    "label": "使用正确度",
    "unit": "无量纲",
    "description": "主从句时态搭配",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 9,
  "semester": 2,
  "subject": "english",
  "chapter": "状语从句",
  "chapterTitle": "复合句",
  "section": "条件状语从句",
  "sectionTitle": "Conditionals",
  "page": 1,
  "quote": "\"如果是真的\"和\"如果是假想的\"，if 从句怎么区分？",
  "edition": "人教版·英语",
  "sceneType": "structure-tree"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const ifclauseconditionalsKernel: SimKernel = {
  id: "if-clause-conditionals",
  subject: "english" as never,
  grade: 9 as never,
  semester: 2,
  title: "Conditionals",
  description: "\"如果是真的\"和\"如果是假想的\"，if 从句怎么区分？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
