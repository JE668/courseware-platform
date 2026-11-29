// Auto-generated from Tongjiang: photoelectric-step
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
  "subject": "physics",
  "chapter": "第四章",
  "chapterTitle": "第四章",
  "section": "第一节",
  "sectionTitle": "第一节",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const photoelectric_stepKernel: SimKernel = {
  id: 'photoelectric-step',
  subject: 'physics',
  title: '光电效应 · 3D 互动课件',
  description: 'physics - 光电效应 · 3D 互动课件',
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
