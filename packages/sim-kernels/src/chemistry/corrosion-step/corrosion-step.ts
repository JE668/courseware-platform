/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：corrosion-step — 吸氧腐蚀与暖贴的设计
 * 教材：人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理 第4章 化学反应与电能 · 第3节 金属的腐蚀与防护（p.111）
 * 溯源引用：作为正极（阴极）
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "env",
    "label": "溶液",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "h",
      "fe"
    ],
    "description": "铜匠中控台滑块「溶液」",
    "isAdvanced": false
  },
  {
    "key": "t",
    "label": "放置时间",
    "unit": "min",
    "min": 0,
    "max": 30,
    "step": 1,
    "default": 30,
    "affects": [
      "h",
      "temp",
      "fe",
      "dir"
    ],
    "description": "铜匠中控台滑块「放置时间」",
    "isAdvanced": false
  },
  {
    "key": "mix",
    "label": "暖贴碳粉比例",
    "unit": "无量纲",
    "min": 0.05,
    "max": 0.4,
    "step": 0.05,
    "default": 0.2,
    "affects": [
      "h",
      "temp",
      "fe",
      "dir"
    ],
    "description": "铜匠中控台滑块「暖贴碳粉比例」",
    "isAdvanced": false
  },
  {
    "key": "carbon",
    "label": "碳粉",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "h"
    ],
    "description": "铜匠中控台开关「碳粉」",
    "isAdvanced": false
  },
  {
    "key": "air",
    "label": "空气",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "h",
      "fe"
    ],
    "description": "铜匠中控台开关「空气」",
    "isAdvanced": false
  },
  {
    "key": "zn",
    "label": "锌块",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "h",
      "fe"
    ],
    "description": "铜匠中控台开关「锌块」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "h",
    "label": "导管中液柱高度 h",
    "unit": "m",
    "description": "主观测量：导管中液柱高度 h；默认工况锚点 58",
    "precision": 3,
    "isDerived": true,
    "anchor": 58,
    "anchorSource": "key"
  },
  {
    "key": "temp",
    "label": "暖贴温度 T",
    "unit": "K",
    "description": "测量口径：0.1 ℃ 分度",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "fe",
    "label": "Fe²⁺ 检验",
    "unit": "无量纲",
    "description": "测量口径：铁氰化钾",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dir",
    "label": "液柱方向",
    "unit": "无量纲",
    "description": "测量口径：文字读数",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "chemistry",
  chapter: "第4章",
  chapterTitle: "化学反应与电能",
  section: "第3节",
  sectionTitle: "金属的腐蚀与防护",
  page: 111,
  figure: undefined,
  quote: "作为正极（阴极）",
  edition: "人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const corrosionstepKernel: SimKernel = {
  id: "corrosion-step",
  subject: "chemistry",
  grade: 11,
  semester: 1,
  title: "吸氧腐蚀与暖贴的设计",
  description: "原理与现象 | Fe − 2e⁻ = Fe²⁺ · 正极 2H₂O + O₂ + 4e⁻ = 4OH⁻ · 钢铁腐蚀以吸氧腐蚀为主 | 铁生锈这么慢的事，凭什么能做出一个 45 ℃ 以上的暖贴？又凭什么反过来用它保护铁不生锈？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
