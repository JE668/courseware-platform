/**
 * math 课件内核 — 直角三角形
 * 教材：人教版·数学 勾股定理 直角三角形
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "a",
    "label": "直角边 a",
    "unit": "单位长",
    "min": 1,
    "max": 10,
    "step": 0.5,
    "default": 3,
    "affects": [
      "hypotenuse",
      "area"
    ],
    "description": "一条直角边",
    "isAdvanced": false
  },
  {
    "key": "b",
    "label": "直角边 b",
    "unit": "单位长",
    "min": 1,
    "max": 10,
    "step": 0.5,
    "default": 4,
    "affects": [
      "hypotenuse",
      "area"
    ],
    "description": "另一条直角边",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "hypotenuse",
    "label": "斜边 c",
    "unit": "单位长",
    "description": "√(a²+b²)",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "area",
    "label": "面积",
    "unit": "平方单位",
    "description": "ab/2",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 8,
  "semester": 1,
  "subject": "math",
  "chapter": "勾股定理",
  "chapterTitle": "勾股定理",
  "section": "勾股定理",
  "sectionTitle": "直角三角形",
  "page": 1,
  "quote": "直角三角形三边之间有什么确定的数量关系？",
  "edition": "人教版·数学",
  "sceneType": "solid-geometry"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const pythagoreantheoremKernel: SimKernel = {
  id: "pythagorean-theorem",
  subject: "math" as never,
  grade: 8 as never,
  semester: 1,
  title: "直角三角形",
  description: "直角三角形三边之间有什么确定的数量关系？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
