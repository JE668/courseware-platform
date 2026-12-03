/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：impulse-step — 神经冲动的产生和传导
 * 教材：人教版(2019)·普通高中教科书·生物学 选择性必修 1 稳态与调节 第2章 神经调节 · 第3节 神经冲动的产生和传导（p.27）
 * 溯源引用：先 a 后 b
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "na",
    "label": "膜外 Na⁺ 浓度",
    "unit": "%",
    "min": 50,
    "max": 150,
    "step": 5,
    "default": 100,
    "affects": [
      "u",
      "state",
      "peak",
      "da"
    ],
    "description": "铜匠中控台滑块「膜外 Na⁺ 浓度」",
    "isAdvanced": false
  },
  {
    "key": "stim",
    "label": "电刺激",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "u",
      "state",
      "peak",
      "da"
    ],
    "description": "铜匠中控台开关「电刺激」",
    "isAdvanced": false
  },
  {
    "key": "block",
    "label": "Na⁺ 通道",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "state"
    ],
    "description": "铜匠中控台开关「Na⁺ 通道」",
    "isAdvanced": false
  },
  {
    "key": "coc",
    "label": "可卡因",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "da"
    ],
    "description": "铜匠中控台开关「可卡因」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "u",
    "label": "u",
    "unit": "无量纲",
    "description": "主观测量：u",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "state",
    "label": "状态",
    "unit": "无量纲",
    "description": "测量口径：p.28",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "peak",
    "label": "峰值电位",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "da",
    "label": "间隙多巴胺",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "biology",
  chapter: "第2章",
  chapterTitle: "神经调节",
  section: "第3节",
  sectionTitle: "神经冲动的产生和传导",
  page: 27,
  figure: undefined,
  quote: "先 a 后 b",
  edition: "人教版(2019)·普通高中教科书·生物学 选择性必修 1 稳态与调节",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const impulsestepKernel: SimKernel = {
  id: "impulse-step",
  subject: "biology",
  grade: 11,
  semester: 1,
  title: "神经冲动的产生和传导",
  description: "原理与现象 | 静息 K⁺ 外流 · 兴奋 Na⁺ 内流 | 发令枪响后 0.1 s 内起跑就算抢跑（教材 p.27）——兴奋在身体里怎样「跑」过去？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
