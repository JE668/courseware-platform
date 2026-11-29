// Auto-generated from Tongjiang: enzyme-step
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
  "subject": "biology",
  "chapter": "第七章",
  "chapterTitle": "第七章",
  "section": "实验活动",
  "sectionTitle": "实验活动",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const enzyme_stepKernel: SimKernel = {
  id: 'enzyme-step',
  subject: 'biology',
  title: '影响酶活性的条件 · 3D 互动课件',
  description: 'biology - 影响酶活性的条件 · 3D 互动课件',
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
