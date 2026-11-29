import { SimKernel, SimKernelInput, SimObservable, TextbookRef } from '@courseware/core';

export const insolationstepKernel: SimKernel = {
  id: 'insolation-step',
  subject: 'geography' as any,
  grade: 10,
  semester: 1,
  title: '太阳直射点的回归运动与四季、五带 · 3D 互动课件',
  description: '',
  paramSchema: [

  ],
  observableSchema: [
    {
      key: 'main',
      label: '主观测量',
      unit: '',
      description: '主要观测输出',
    }
  ],
  textbookRef:     {
      publisher: "People's Education Press",
      grade: 10,
      semester: 1,
      subject: 'geography',
      chapter: '',
      chapterTitle: '',
      section: '',
      sectionTitle: '',
      page: 0,
      figure: '',
      quote: '',
    },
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
