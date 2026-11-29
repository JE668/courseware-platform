// Auto-generated from Tongjiang: electrolysis-step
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
  "chapter": "第八章",
  "chapterTitle": "第八章",
  "section": "第一节",
  "sectionTitle": "第一节",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const electrolysis_stepKernel: SimKernel = {
  id: 'electrolysis-step',
  subject: 'chemistry',
  title: '电解原理：电解氯化铜溶液与饱和食盐水 · 3D 互动课件',
  description: 'chemistry - 电解原理：电解氯化铜溶液与饱和食盐水 · 3D 互动课件',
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
