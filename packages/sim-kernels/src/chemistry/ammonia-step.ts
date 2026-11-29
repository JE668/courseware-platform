// Auto-generated from Tongjiang: ammonia-step
import { SimKernel, SimParam, SimObservable, TextbookRef } from '@courseware/core';

const paramSchema: SimParam[] = [
  {
    "key": "param1",
    "label": "参数 1",
    "unit": "",
    "min": 0,
    "max": 100,
    "step": 1,
    "default": 50,
    "affects": [],

  }
];

const observableSchema: SimObservable[] = [];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 11,
  "semester": 2,
  "subject": "chemistry",
  "chapter": "第二章",
  "chapterTitle": "第二章",
  "section": "第四节",
  "sectionTitle": "第四节",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const ammonia_stepKernel: SimKernel = {
  id: 'ammonia-step',
  subject: 'chemistry',
  title: '氨的制备与性质（含喷泉实验） · 3D 互动课件',
  description: 'chemistry - 氨的制备与性质（含喷泉实验） · 3D 互动课件',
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
