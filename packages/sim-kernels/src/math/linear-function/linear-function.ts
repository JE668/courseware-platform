/**
 * math 课件内核 — 直线
 * 教材：人教版·数学 一次函数 直线
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "k",
    "label": "斜率 k",
    "unit": "无量纲",
    "min": -5,
    "max": 5,
    "step": 0.1,
    "default": 1,
    "affects": [
      "slope",
      "monotonic"
    ],
    "description": "倾斜程度",
    "isAdvanced": false
  },
  {
    "key": "b",
    "label": "截距 b",
    "unit": "无量纲",
    "min": -5,
    "max": 5,
    "step": 0.1,
    "default": 0,
    "affects": [
      "yIntercept"
    ],
    "description": "与 y 轴交点",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "slope",
    "label": "斜率",
    "unit": "无量纲",
    "description": "k",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "yIntercept",
    "label": "y 轴截距",
    "unit": "无量纲",
    "description": "b",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "monotonic",
    "label": "单调性",
    "unit": "无量纲",
    "description": "k>0 递增，k<0 递减",
    "precision": 0,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 8,
  "semester": 1,
  "subject": "math",
  "chapter": "一次函数",
  "chapterTitle": "一次函数",
  "section": "一次函数的图像",
  "sectionTitle": "直线",
  "page": 1,
  "quote": "k 和 b 分别把直线怎么\"掰\"和\"抬\"？",
  "edition": "人教版·数学",
  "sceneType": "function-curve"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const linearfunctionKernel: SimKernel = {
  id: "linear-function",
  subject: "math" as never,
  grade: 8 as never,
  semester: 1,
  title: "直线",
  description: "k 和 b 分别把直线怎么\"掰\"和\"抬\"？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
