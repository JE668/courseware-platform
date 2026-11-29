// Auto-generated from Tongjiang: centripetal-step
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
  "subject": "physics",
  "chapter": "第二章",
  "chapterTitle": "第二章",
  "section": "第三节",
  "sectionTitle": "第三节",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const centripetal_stepKernel: SimKernel = {
  id: 'centripetal-step',
  subject: 'physics',
  title: '探究向心力大小与半径、角速度、质量的关系 · 3D 互动课件',
  description: 'physics - 探究向心力大小与半径、角速度、质量的关系 · 3D 互动课件',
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
