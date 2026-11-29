// Auto-generated from Tongjiang: earth-motion-step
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

export const earth_motion_stepKernel: SimKernel = {
  id: 'earth-motion-step',
  subject: 'geography',
  title: '地球运动的地理意义 · 3D 互动课件',
  description: 'geography - 地球运动的地理意义 · 3D 互动课件',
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
