/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：equilibrium-step — 探究影响化学平衡移动的因素
 * 教材：人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理 第2章 化学反应速率与化学平衡 · 第2节 化学平衡（p.32）
 * 溯源引用：化学平衡状态的本质特征
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "sys",
    "label": "读数体系",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "main",
      "Q",
      "K",
      "dir"
    ],
    "description": "铜匠中控台滑块「读数体系」",
    "isAdvanced": false
  },
  {
    "key": "nDrop",
    "label": "铁管滴数",
    "unit": "滴",
    "min": 0,
    "max": 10,
    "step": 1,
    "default": 0,
    "affects": [
      "main",
      "Q",
      "K",
      "dir"
    ],
    "description": "铜匠中控台滑块「铁管滴数」",
    "isAdvanced": false
  },
  {
    "key": "nCr",
    "label": "铬管加碱",
    "unit": "滴",
    "min": -10,
    "max": 10,
    "step": 1,
    "default": 0,
    "affects": [
      "Q",
      "K"
    ],
    "description": "铜匠中控台滑块「铬管加碱」",
    "isAdvanced": false
  },
  {
    "key": "T",
    "label": "水浴温度",
    "unit": "℃",
    "min": 0,
    "max": 80,
    "step": 1,
    "default": 25,
    "affects": [
      "main",
      "Q",
      "K",
      "dir"
    ],
    "description": "铜匠中控台滑块「水浴温度」",
    "isAdvanced": false
  },
  {
    "key": "reagent",
    "label": "铁管滴瓶",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "main",
      "Q",
      "K",
      "dir"
    ],
    "description": "铜匠中控台开关「铁管滴瓶」",
    "isAdvanced": false
  },
  {
    "key": "iron",
    "label": "铁粉",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "Q",
      "K"
    ],
    "description": "铜匠中控台开关「铁粉」",
    "isAdvanced": false
  },
  {
    "key": "errT",
    "label": "未回室温就读数",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "main",
      "Q",
      "K",
      "dir"
    ],
    "description": "铜匠中控台开关「未回室温就读数」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "main",
    "label": "c(有色组分)",
    "unit": "mol/L",
    "description": "主观测量：c(有色组分)",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "Q",
    "label": "刚改变时 Q",
    "unit": "无量纲",
    "description": "测量口径：无量纲；默认工况锚点 26",
    "precision": 3,
    "isDerived": true,
    "anchor": 26,
    "anchorSource": "key"
  },
  {
    "key": "K",
    "label": "平衡常数 K",
    "unit": "无量纲",
    "description": "测量口径：只随温度变；默认工况锚点 146",
    "precision": 3,
    "isDerived": true,
    "anchor": 146,
    "anchorSource": "key"
  },
  {
    "key": "dir",
    "label": "移动方向",
    "unit": "无量纲",
    "description": "测量口径：Q 与 K 比较",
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
  section: "第2节",
  sectionTitle: "化学平衡",
  page: 32,
  figure: undefined,
  quote: "化学平衡状态的本质特征",
  edition: "人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const equilibriumstepKernel: SimKernel = {
  id: "equilibrium-step",
  subject: "chemistry",
  grade: 11,
  semester: 1,
  title: "探究影响化学平衡移动的因素",
  description: "原理与实验 | Fe³⁺ + 3SCN⁻ ⇌ Fe(SCN)₃ | 改变一个条件，凭什么说平衡「往哪边移」？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
