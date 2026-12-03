/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：water-cycle-step — 水循环的过程与地理意义
 * 教材：人教版(2019)·普通高中教科书·地理 必修 第一册 第3章 地球上的水 · 第1节 水循环（p.46）
 * 溯源引用：陆地径流入海
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "sun",
    "label": "太阳辐射",
    "unit": "无量纲",
    "min": 0.4,
    "max": 1.6,
    "step": 0.05,
    "default": 1,
    "affects": [
      "Pl"
    ],
    "description": "铜匠中控台滑块「太阳辐射」",
    "isAdvanced": false
  },
  {
    "key": "trans",
    "label": "水汽输送",
    "unit": "%",
    "min": 0,
    "max": 30,
    "step": 1,
    "default": 10,
    "affects": [
      "Pl",
      "R",
      "I"
    ],
    "description": "铜匠中控台滑块「水汽输送」",
    "isAdvanced": false
  },
  {
    "key": "plant",
    "label": "植被覆盖度",
    "unit": "%",
    "min": 0,
    "max": 100,
    "step": 5,
    "default": 40,
    "affects": [
      "R",
      "Pl",
      "I",
      "renew"
    ],
    "description": "铜匠中控台滑块「植被覆盖度」",
    "isAdvanced": false
  },
  {
    "key": "body",
    "label": "水体",
    "unit": "无量纲",
    "min": 0,
    "max": 5,
    "step": 1,
    "default": 0,
    "affects": [
      "renew"
    ],
    "description": "铜匠中控台滑块「水体」",
    "isAdvanced": false
  },
  {
    "key": "cyc",
    "label": "循环类型",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "R",
      "Pl",
      "I",
      "renew"
    ],
    "description": "铜匠中控台开关「循环类型」",
    "isAdvanced": false
  },
  {
    "key": "mulch",
    "label": "地表覆盖",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "R",
      "I"
    ],
    "description": "铜匠中控台开关「地表覆盖」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "R",
    "label": "陆地径流入海",
    "unit": "无量纲",
    "description": "主观测量：陆地径流入海",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "Pl",
    "label": "陆地降水",
    "unit": "mm",
    "description": "测量口径：mm/a",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "I",
    "label": "下渗",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "renew",
    "label": "更新周期",
    "unit": "无量纲",
    "description": "测量口径：教材表 3.1",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "geography",
  chapter: "第3章",
  chapterTitle: "地球上的水",
  section: "第1节",
  sectionTitle: "水循环",
  page: 46,
  figure: "图3.2",
  quote: "陆地径流入海",
  edition: "人教版(2019)·普通高中教科书·地理 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const watercyclestepKernel: SimKernel = {
  id: "water-cycle-step",
  subject: "geography",
  grade: 10,
  semester: 1,
  title: "水循环的过程与地理意义",
  description: "原理与现象 | 蒸发 → 输送 → 降水 → 下渗与径流 | 江河不断注入大海，为什么大海的水没有增多？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
