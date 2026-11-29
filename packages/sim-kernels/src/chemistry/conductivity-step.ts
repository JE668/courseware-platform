// Auto-generated from Tongjiang: conductivity-step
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
  "chapter": "第三章",
  "chapterTitle": "第三章",
  "section": "实验活动",
  "sectionTitle": "实验活动",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const conductivity_stepKernel: SimKernel = {
  id: 'conductivity-step',
  subject: 'chemistry',
  title: '电解质的电离与溶液导电性、离子反应的实质 · 3D 互动课件',
  description: 'chemistry - 电解质的电离与溶液导电性、离子反应的实质 · 3D 互动课件',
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
