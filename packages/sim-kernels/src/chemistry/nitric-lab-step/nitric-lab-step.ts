import { SimKernel, SimKernelInput, SimObservable, TextbookRef } from '@courseware/core';

export const nitriclabstepKernel: SimKernel = {
  id: 'nitric-lab-step',
  subject: 'chemistry' as any,
  grade: 10,
  semester: 2,
  title: '浓、稀硝酸的性质与氮氧化物的转化 · 3D 互动课件',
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
      semester: 2,
      subject: 'chemistry',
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
