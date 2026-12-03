/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：haber-step — 合成氨工业
 * 教材：人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理 第2章 化学反应速率与化学平衡 · 第4节 化学反应的调控（p.46）
 * 溯源引用：为什么合成氨要分这么多工段
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "T",
    "label": "床层温度",
    "unit": "℃",
    "min": 300,
    "max": 700,
    "step": 5,
    "default": 450,
    "affects": [
      "rate",
      "xeq",
      "util",
      "act"
    ],
    "description": "铜匠中控台滑块「床层温度」",
    "isAdvanced": false
  },
  {
    "key": "P",
    "label": "系统压力",
    "unit": "MPa",
    "min": 5,
    "max": 45,
    "step": 0.5,
    "default": 25,
    "affects": [
      "xeq",
      "act"
    ],
    "description": "铜匠中控台滑块「系统压力」",
    "isAdvanced": false
  },
  {
    "key": "r",
    "label": "氢氮比 H₂∶N₂",
    "unit": "无量纲",
    "min": 2.2,
    "max": 4,
    "step": 0.05,
    "default": 2.8,
    "affects": [
      "xeq"
    ],
    "description": "铜匠中控台滑块「氢氮比 H₂∶N₂」",
    "isAdvanced": false
  },
  {
    "key": "cat",
    "label": "铁触媒",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "xeq",
      "act"
    ],
    "description": "铜匠中控台开关「铁触媒」",
    "isAdvanced": false
  },
  {
    "key": "purify",
    "label": "原料气净化",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "rate",
      "xeq",
      "util",
      "act"
    ],
    "description": "铜匠中控台开关「原料气净化」",
    "isAdvanced": false
  },
  {
    "key": "rec",
    "label": "循环（未反应气回炉）",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "rate",
      "xeq",
      "util",
      "act"
    ],
    "description": "铜匠中控台开关「循环（未反应气回炉）」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "rate",
    "label": "氨产率",
    "unit": "%",
    "description": "主观测量：氨产率",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "xeq",
    "label": "NH₃ 平衡含量",
    "unit": "%",
    "description": "测量口径：教材表",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "util",
    "label": "原料利用率",
    "unit": "%",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "act",
    "label": "触媒活性",
    "unit": "无量纲",
    "description": "测量口径：净化·温度",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "chemistry",
  chapter: "第2章",
  chapterTitle: "化学反应速率与化学平衡",
  section: "第4节",
  sectionTitle: "化学反应的调控",
  page: 46,
  figure: undefined,
  quote: "为什么合成氨要分这么多工段",
  edition: "人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const haberstepKernel: SimKernel = {
  id: "haber-step",
  subject: "chemistry",
  grade: 11,
  semester: 1,
  title: "合成氨工业",
  description: "工业流程 | N₂(g) + 3H₂(g) ⇌ 2NH₃(g) | 怎样把空气里的氮又快、又多、又省地变成氨？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
