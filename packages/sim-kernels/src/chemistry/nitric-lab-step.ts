// Auto-generated from Tongjiang: nitric-lab-step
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
  "chapter": "第五章",
  "chapterTitle": "第五章",
  "section": "实验活动",
  "sectionTitle": "实验活动",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const nitric_lab_stepKernel: SimKernel = {
  id: 'nitric-lab-step',
  subject: 'chemistry',
  title: '浓、稀硝酸的性质与氮氧化物的转化 · 3D 互动课件',
  description: 'chemistry - 浓、稀硝酸的性质与氮氧化物的转化 · 3D 互动课件',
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
