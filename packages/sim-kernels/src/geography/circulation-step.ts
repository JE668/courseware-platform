// Auto-generated from Tongjiang: circulation-step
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
  "subject": "geography",
  "chapter": "第四章",
  "chapterTitle": "第四章",
  "section": "第三节",
  "sectionTitle": "第三节",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const circulation_stepKernel: SimKernel = {
  id: 'circulation-step',
  subject: 'geography',
  title: '气压带、风带与三圈环流 · 3D 互动课件',
  description: 'geography - 气压带、风带与三圈环流 · 3D 互动课件',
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
