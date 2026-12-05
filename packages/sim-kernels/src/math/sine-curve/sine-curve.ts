/**
 * math 课件内核 — 正弦曲线
 * 教材：人教版·数学 三角函数 正弦曲线
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "A",
    "label": "振幅 A",
    "unit": "无量纲",
    "min": 0.2,
    "max": 3,
    "step": 0.1,
    "default": 1,
    "affects": [
      "amplitude"
    ],
    "description": "波峰高度",
    "isAdvanced": false
  },
  {
    "key": "omega",
    "label": "角频率 ω",
    "unit": "rad/s",
    "min": 0.2,
    "max": 4,
    "step": 0.1,
    "default": 1,
    "affects": [
      "period"
    ],
    "description": "决定周期",
    "isAdvanced": false
  },
  {
    "key": "phase",
    "label": "初相 φ",
    "unit": "rad",
    "min": -3.14,
    "max": 3.14,
    "step": 0.1,
    "default": 0,
    "affects": [
      "shiftX"
    ],
    "description": "左右平移",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "amplitude",
    "label": "振幅",
    "unit": "无量纲",
    "description": "波峰到平衡位置的距离",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "period",
    "label": "周期 T",
    "unit": "rad",
    "description": "2π/ω",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "shiftX",
    "label": "相位平移",
    "unit": "rad",
    "description": "-φ/ω",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 10,
  "semester": 1,
  "subject": "math",
  "chapter": "三角函数",
  "chapterTitle": "三角函数",
  "section": "正弦函数的图像",
  "sectionTitle": "正弦曲线",
  "page": 1,
  "quote": "正弦曲线为什么是那条平滑的波浪？振幅、周期由谁控制？",
  "edition": "人教版·数学",
  "sceneType": "function-curve"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const sinecurveKernel: SimKernel = {
  id: "sine-curve",
  subject: "math" as never,
  grade: 10 as never,
  semester: 1,
  title: "正弦曲线",
  description: "正弦曲线为什么是那条平滑的波浪？振幅、周期由谁控制？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
