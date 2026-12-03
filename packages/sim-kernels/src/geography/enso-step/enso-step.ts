/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：enso-step — 海—气相互作用与厄尔尼诺、拉尼娜
 * 教材：人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础 第4章 水的运动 · 第3节 海—气相互作用（p.72）
 * 溯源引用：东岸为什么冷
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "sstA",
    "label": "中东部海温异常",
    "unit": "无量纲",
    "min": -3,
    "max": 3,
    "step": 0.1,
    "default": 0,
    "affects": [
      "dT",
      "tEast",
      "wEast",
      "status"
    ],
    "description": "铜匠中控台滑块「中东部海温异常」",
    "isAdvanced": false
  },
  {
    "key": "upw",
    "label": "东岸涌升强度",
    "unit": "无量纲",
    "min": 0.8,
    "max": 1.2,
    "step": 0.05,
    "default": 1,
    "affects": [
      "dT",
      "tEast",
      "wEast",
      "status"
    ],
    "description": "铜匠中控台滑块「东岸涌升强度」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "dT",
    "label": "东西海温差",
    "unit": "无量纲",
    "description": "主观测量：东西海温差",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "tEast",
    "label": "东太平洋海温",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "wEast",
    "label": "东侧垂直",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "status",
    "label": "状态",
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
  subject: "geography",
  chapter: "第4章",
  chapterTitle: "水的运动",
  section: "第3节",
  sectionTitle: "海—气相互作用",
  page: 72,
  figure: "图4.18",
  quote: "东岸为什么冷",
  edition: "人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const ensostepKernel: SimKernel = {
  id: "enso-step",
  subject: "geography",
  grade: 11,
  semester: 1,
  title: "海—气相互作用与厄尔尼诺、拉尼娜",
  description: "原理与现象 | 海温异常 → 温差 → 环流 → 降水 | 秘鲁沿海常年干旱，为什么 2016 年底海水一暖，就下起了暴雨、还死了近百人？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
