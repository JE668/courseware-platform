// Auto-generated from Tongjiang: sulfur-step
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
  "chapter": "第五章",
  "chapterTitle": "第五章",
  "section": "第一节",
  "sectionTitle": "第一节",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const sulfur_stepKernel: SimKernel = {
  id: 'sulfur-step',
  subject: 'chemistry',
  title: '硫、二氧化硫、浓硫酸的性质与不同价态含硫物质的转化 · 3D 互动课件',
  description: 'chemistry - 硫、二氧化硫、浓硫酸的性质与不同价态含硫物质的转化 · 3D 互动课件',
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
