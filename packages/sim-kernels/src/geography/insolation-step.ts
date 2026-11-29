// Auto-generated from Tongjiang: insolation-step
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
  "chapter": "第一章",
  "chapterTitle": "第一章",
  "section": "第二节",
  "sectionTitle": "第二节",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const insolation_stepKernel: SimKernel = {
  id: 'insolation-step',
  subject: 'geography',
  title: '太阳直射点的回归运动与四季、五带 · 3D 互动课件',
  description: 'geography - 太阳直射点的回归运动与四季、五带 · 3D 互动课件',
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
