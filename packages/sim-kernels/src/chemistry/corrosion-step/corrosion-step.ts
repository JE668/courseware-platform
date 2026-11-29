import { SimKernel, SimKernelInput, SimObservable, TextbookRef } from '@courseware/core';

export const corrosionstepKernel: SimKernel = {
  id: 'corrosion-step',
  subject: 'chemistry' as any,
  grade: 10,
  semester: 2,
  title: '吸氧腐蚀与暖贴的设计 · 3D 互动课件',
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
