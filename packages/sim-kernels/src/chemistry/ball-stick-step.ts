// Auto-generated from Tongjiang: ball-stick-step
import { SimKernel, SimParam, SimObservable, TextbookRef } from '@courseware/core';

const paramSchema: SimParam[] = [
  {
    "key": "param_0",
    "label": "参数 1",
    "unit": "",
    "min": 0,
    "max": 100,
    "step": 1,
    "default": 0,
    "affects": [],

  }
];

const observableSchema: SimObservable[] = [];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 10,
  "semester": 1,
  "subject": "chemistry",
  "chapter": "第七章",
  "chapterTitle": "第七章",
  "section": "实验活动8",
  "sectionTitle": "实验活动8",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const ball_stick_stepKernel: SimKernel = {
  id: 'ball-stick-step',
  subject: 'chemistry',
  title: '搭建球棍模型认识有机化合物分子结构 · 3D 互动课件',
  description: 'chemistry - 搭建球棍模型认识有机化合物分子结构 · 3D 互动课件',
  paramSchema,
  observableSchema,
  textbookRef,
  solve: (input) => ({
    observables: {},
    state: {},
    events: [],
    warnings: [],
  }),
  step: (input) => ({
    observables: {},
    state: {},
    events: [],
    warnings: [],
  }),
  observables: (input) => ({}),
  validate: (params) => [],
  reset: () => ({}),
};
