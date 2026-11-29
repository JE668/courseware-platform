// Auto-generated from Tongjiang: mitosis-step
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
  "subject": "biology",
  "chapter": "第二章",
  "chapterTitle": "第二章",
  "section": "第三节",
  "sectionTitle": "第三节",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const mitosis_stepKernel: SimKernel = {
  id: 'mitosis-step',
  subject: 'biology',
  title: '观察根尖分生区组织细胞的有丝分裂 · 3D 互动课件',
  description: 'biology - 观察根尖分生区组织细胞的有丝分裂 · 3D 互动课件',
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
