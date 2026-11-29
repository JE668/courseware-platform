// Auto-generated from Tongjiang: self-induction-step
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
  "semester": 1,
  "subject": "physics",
  "chapter": "第三章",
  "chapterTitle": "第三章",
  "section": "第四节",
  "sectionTitle": "第四节",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const self_induction_stepKernel: SimKernel = {
  id: 'self-induction-step',
  subject: 'physics',
  title: '自感与涡流 · 3D 互动课件',
  description: 'physics - 自感与涡流 · 3D 互动课件',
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
