/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：heating-step — 大气受热过程
 * 教材：人教版(2019)·普通高中教科书·地理 必修 第一册 第2章 地球上的大气 · 第2节 大气受热过程和大气运动（p.34）
 * 溯源引用：削弱 + 到达地面 = 入射
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "cloud",
    "label": "云量",
    "unit": "无量纲",
    "min": 0,
    "max": 100,
    "step": 5,
    "default": 65,
    "affects": [
      "range",
      "sSfc"
    ],
    "description": "铜匠中控台滑块「云量」",
    "isAdvanced": false
  },
  {
    "key": "ghg",
    "label": "水汽与二氧化碳含量",
    "unit": "无量纲",
    "min": 0.5,
    "max": 1.5,
    "step": 0.1,
    "default": 1,
    "affects": [
      "lDown",
      "range",
      "sSfc",
      "nNight"
    ],
    "description": "铜匠中控台滑块「水汽与二氧化碳含量」",
    "isAdvanced": false
  },
  {
    "key": "alb",
    "label": "地表反照率",
    "unit": "无量纲",
    "min": 0.05,
    "max": 0.85,
    "step": 0.005,
    "default": 0.135,
    "affects": [
      "lDown",
      "range",
      "sSfc",
      "nNight"
    ],
    "description": "铜匠中控台滑块「地表反照率」",
    "isAdvanced": false
  },
  {
    "key": "atm",
    "label": "大气层",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "lDown",
      "range",
      "sSfc",
      "nNight"
    ],
    "description": "铜匠中控台开关「大气层」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "lDown",
    "label": "大气逆辐射",
    "unit": "无量纲",
    "description": "主观测量：大气逆辐射",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "range",
    "label": "昼夜温差",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "sSfc",
    "label": "到达地面",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "nNight",
    "label": "夜间净损失",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "geography",
  chapter: "第2章",
  chapterTitle: "地球上的大气",
  section: "第2节",
  sectionTitle: "大气受热过程和大气运动",
  page: 34,
  figure: undefined,
  quote: "削弱 + 到达地面 = 入射",
  edition: "人教版(2019)·普通高中教科书·地理 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const heatingstepKernel: SimKernel = {
  id: "heating-step",
  subject: "geography",
  grade: 10,
  semester: 1,
  title: "大气受热过程",
  description: "原理与现象 | 太阳短波 → 地面长波 → 大气逆辐射 | 太阳晒了一整天的地面，为什么白天先热起来，夜里又凉得那么快——大气到底替地面留住了多少热？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
