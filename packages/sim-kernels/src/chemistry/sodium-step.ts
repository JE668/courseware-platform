// Auto-generated from Tongjiang: sodium-step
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
  "chapter": "第二章",
  "chapterTitle": "第二章",
  "section": "第一节",
  "sectionTitle": "第一节",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const sodium_stepKernel: SimKernel = {
  id: 'sodium-step',
  subject: 'chemistry',
  title: '金属钠的性质（含钠着火扑救） · 3D 互动课件',
  description: 'chemistry - 金属钠的性质（含钠着火扑救） · 3D 互动课件',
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
