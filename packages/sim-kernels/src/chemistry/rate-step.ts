// Auto-generated from Tongjiang: rate-step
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
  "semester": 2,
  "subject": "chemistry",
  "chapter": "第六章",
  "chapterTitle": "第六章",
  "section": "实验活动7",
  "sectionTitle": "实验活动7",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const rate_stepKernel: SimKernel = {
  id: 'rate-step',
  subject: 'chemistry',
  title: '化学反应速率的影响因素 · 3D 互动课件',
  description: 'chemistry - 化学反应速率的影响因素 · 3D 互动课件',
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
