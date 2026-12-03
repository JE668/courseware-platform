/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：soil-step — 土壤的主要形成因素与土壤剖面观察
 * 教材：人教版(2019)·普通高中教科书·地理 必修 第一册 第5章 植被与土壤 · 第2节 土壤（p.88）
 * 溯源引用：表土 / 心土 / 底土
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "bio",
    "label": "植被覆盖率",
    "unit": "无量纲",
    "min": 0,
    "max": 100,
    "step": 5,
    "default": 60,
    "affects": [
      "hSoil",
      "om",
      "t20",
      "profileText"
    ],
    "description": "铜匠中控台滑块「植被覆盖率」",
    "isAdvanced": false
  },
  {
    "key": "temp",
    "label": "年均温",
    "unit": "无量纲",
    "min": 5,
    "max": 25,
    "step": 1,
    "default": 15,
    "affects": [
      "om",
      "profileText"
    ],
    "description": "铜匠中控台滑块「年均温」",
    "isAdvanced": false
  },
  {
    "key": "rain",
    "label": "年降水量",
    "unit": "无量纲",
    "min": 200,
    "max": 2000,
    "step": 50,
    "default": 800,
    "affects": [
      "hSoil",
      "om",
      "t20",
      "profileText"
    ],
    "description": "铜匠中控台滑块「年降水量」",
    "isAdvanced": false
  },
  {
    "key": "parent",
    "label": "成土母质",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 1,
    "affects": [
      "profileText"
    ],
    "description": "铜匠中控台滑块「成土母质」",
    "isAdvanced": false
  },
  {
    "key": "land",
    "label": "地貌部位",
    "unit": "无量纲",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 2,
    "affects": [
      "hSoil",
      "om",
      "t20",
      "profileText"
    ],
    "description": "铜匠中控台滑块「地貌部位」",
    "isAdvanced": false
  },
  {
    "key": "years",
    "label": "成土时间",
    "unit": "无量纲",
    "min": 0,
    "max": 2000,
    "step": 50,
    "default": 1000,
    "affects": [
      "hSoil",
      "om",
      "t20",
      "profileText"
    ],
    "description": "铜匠中控台滑块「成土时间」",
    "isAdvanced": false
  },
  {
    "key": "farm",
    "label": "人类活动",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "hSoil",
      "om",
      "t20",
      "profileText"
    ],
    "description": "铜匠中控台开关「人类活动」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "hSoil",
    "label": "土层总厚度",
    "unit": "无量纲",
    "description": "主观测量：土层总厚度",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "om",
    "label": "表层有机质",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "t20",
    "label": "形成 20 cm",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "profileText",
    "label": "质地",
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
  chapter: "第5章",
  chapterTitle: "植被与土壤",
  section: "第2节",
  sectionTitle: "土壤",
  page: 88,
  figure: "图5.17",
  quote: "表土 / 心土 / 底土",
  edition: "人教版(2019)·普通高中教科书·地理 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const soilstepKernel: SimKernel = {
  id: "soil-step",
  subject: "geography",
  grade: 10,
  semester: 1,
  title: "土壤的主要形成因素与土壤剖面观察",
  description: "原理与现象 | 土壤 = 矿物质 + 有机质 + 水分 + 空气 | 东北的土又黑又肥，南方的土为什么相对贫瘠？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
