/**
 * math 课件内核 — 抛物线
 * 教材：人教版·数学 二次函数 抛物线
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "a",
    "label": "二次项系数 a",
    "unit": "无量纲",
    "min": -3,
    "max": 3,
    "step": 0.1,
    "default": 1,
    "affects": [
      "opening",
      "vertexY",
      "axisX"
    ],
    "description": "决定开口方向与宽窄",
    "isAdvanced": false
  },
  {
    "key": "b",
    "label": "一次项系数 b",
    "unit": "无量纲",
    "min": -6,
    "max": 6,
    "step": 0.1,
    "default": 0,
    "affects": [
      "vertexX",
      "axisX",
      "vertexY"
    ],
    "description": "影响对称轴位置",
    "isAdvanced": false
  },
  {
    "key": "c",
    "label": "常数项 c",
    "unit": "无量纲",
    "min": -6,
    "max": 6,
    "step": 0.1,
    "default": 0,
    "affects": [
      "vertexY"
    ],
    "description": "抛物线与 y 轴交点",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "opening",
    "label": "开口方向",
    "unit": "无量纲",
    "description": "a>0 向上，a<0 向下",
    "precision": 0,
    "isDerived": true
  },
  {
    "key": "vertexX",
    "label": "顶点横坐标",
    "unit": "无量纲",
    "description": "-b/2a",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "vertexY",
    "label": "顶点纵坐标",
    "unit": "无量纲",
    "description": "顶点值",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "axisX",
    "label": "对称轴",
    "unit": "无量纲",
    "description": "x = -b/2a",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 9,
  "semester": 1,
  "subject": "math",
  "chapter": "二次函数",
  "chapterTitle": "二次函数",
  "section": "二次函数的图像",
  "sectionTitle": "抛物线",
  "page": 1,
  "quote": "为什么二次函数的图像一定是抛物线？开口方向、顶点、对称轴由谁决定？",
  "edition": "人教版·数学",
  "sceneType": "function-curve"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const quadraticfunctiongraphKernel: SimKernel = {
  id: "quadratic-function-graph",
  subject: "math" as never,
  grade: 9 as never,
  semester: 1,
  title: "抛物线",
  description: "为什么二次函数的图像一定是抛物线？开口方向、顶点、对称轴由谁决定？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
