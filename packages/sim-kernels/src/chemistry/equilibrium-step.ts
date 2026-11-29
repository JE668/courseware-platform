// Auto-generated from Tongjiang: equilibrium-step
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
  "chapter": "第二章",
  "chapterTitle": "第二章",
  "section": "第二节",
  "sectionTitle": "第二节",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const equilibrium_stepKernel: SimKernel = {
  id: 'equilibrium-step',
  subject: 'chemistry',
  title: '探究影响化学平衡移动的因素 · 3D 互动课件',
  description: 'chemistry - 探究影响化学平衡移动的因素 · 3D 互动课件',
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
