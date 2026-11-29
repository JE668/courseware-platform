// Auto-generated from Tongjiang: titration-step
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
  "grade": 11,
  "semester": 2,
  "subject": "chemistry",
  "chapter": "第三章",
  "chapterTitle": "第三章",
  "section": "实验活动2",
  "sectionTitle": "实验活动2",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const titration_stepKernel: SimKernel = {
  id: 'titration-step',
  subject: 'chemistry',
  title: '强酸与强碱的中和滴定 · 3D 互动课件',
  description: 'chemistry - 强酸与强碱的中和滴定 · 3D 互动课件',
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
