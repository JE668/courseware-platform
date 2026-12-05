/**
 * math 课件内核 — 指数增长与衰减
 * 教材：人教版·数学 基本初等函数 指数增长与衰减
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "base",
    "label": "底数 a",
    "unit": "无量纲",
    "min": 0.2,
    "max": 4,
    "step": 0.1,
    "default": 2,
    "affects": [
      "growth",
      "yAtOne"
    ],
    "description": "底数决定增减",
    "isAdvanced": false
  },
  {
    "key": "x",
    "label": "自变量 x",
    "unit": "无量纲",
    "min": -3,
    "max": 3,
    "step": 0.1,
    "default": 1,
    "affects": [
      "yValue"
    ],
    "description": "取值点",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "growth",
    "label": "增减性",
    "unit": "无量纲",
    "description": "a>1 增，0<a<1 减",
    "precision": 0,
    "isDerived": true
  },
  {
    "key": "yAtOne",
    "label": "x=1 时的值",
    "unit": "无量纲",
    "description": "a",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "yValue",
    "label": "f(x)",
    "unit": "无量纲",
    "description": "a^x",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 11,
  "semester": 1,
  "subject": "math",
  "chapter": "指数函数",
  "chapterTitle": "基本初等函数",
  "section": "指数函数",
  "sectionTitle": "指数增长与衰减",
  "page": 1,
  "quote": "底数大于 1 和小于 1，两条曲线为什么长成镜像？",
  "edition": "人教版·数学",
  "sceneType": "function-curve"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const exponentialgrowthKernel: SimKernel = {
  id: "exponential-growth",
  subject: "math" as never,
  grade: 11 as never,
  semester: 1,
  title: "指数增长与衰减",
  description: "底数大于 1 和小于 1，两条曲线为什么长成镜像？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
