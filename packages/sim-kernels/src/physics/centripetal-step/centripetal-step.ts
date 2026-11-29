import { SimKernel, SimKernelInput, SimObservable, TextbookRef } from '@courseware/core';

export const centripetalstepKernel: SimKernel = {
  id: 'centripetal-step',
  subject: 'physics' as any,
  grade: 10,
  semester: 1,
  title: '探究向心力大小与半径、角速度、质量的关系 · 3D 互动课件',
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
      subject: 'physics',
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
