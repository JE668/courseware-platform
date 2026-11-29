// Auto-generated from Tongjiang: sulfuric-step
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
  "section": "工业制硫酸",
  "sectionTitle": "工业制硫酸",
  "page": 1,
  "figure": "Fig 1",
  "quote": ""
};

export const sulfuric_stepKernel: SimKernel = {
  id: 'sulfuric-step',
  subject: 'chemistry',
  title: '接触法制硫酸 · 3D 互动课件',
  description: 'chemistry - 接触法制硫酸 · 3D 互动课件',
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
