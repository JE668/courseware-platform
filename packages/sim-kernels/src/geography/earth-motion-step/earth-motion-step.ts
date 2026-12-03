/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：earth-motion-step — 地球运动的地理意义
 * 教材：人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础 第1章 地球的运动 · 第2节 地球运动的地理意义（p.7）
 * 溯源引用：天亮了天黑了
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "stepIndex",
    "label": "教学步骤",
    "unit": "步",
    "min": 0,
    "max": 8,
    "step": 1,
    "default": 0,
    "affects": [
      "main"
    ],
    "description": "课件无连续可调参数，改为按教学步骤推进",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "main",
    "label": "主观测量",
    "unit": "无量纲",
    "description": "课件主观测输出",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "geography",
  chapter: "第1章",
  chapterTitle: "地球的运动",
  section: "第2节",
  sectionTitle: "地球运动的地理意义",
  page: 7,
  figure: "图1.4",
  quote: "天亮了天黑了",
  edition: "人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const earthmotionstepKernel: SimKernel = {
  id: "earth-motion-step",
  subject: "geography",
  grade: 11,
  semester: 1,
  title: "地球运动的地理意义",
  description: "原理与现象 | 自转 → 昼夜交替 · 公转 → 直射点移动 | 同一时刻，为什么北京是中午、纽约是半夜，而夏天的白天又比冬天长？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
