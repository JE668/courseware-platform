/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：sulfuric-step — 接触法制硫酸
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第二册 第5章 化工生产中的重要非金属元素 · 第1节 硫及其化合物（p.2）
 * 溯源引用：接触法为什么分这么多工段
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "L",
    "label": "投矿负荷",
    "unit": "%",
    "min": 80,
    "max": 120,
    "step": 1,
    "default": 100,
    "affects": [
      "acid",
      "mist"
    ],
    "description": "铜匠中控台滑块「投矿负荷」",
    "isAdvanced": false
  },
  {
    "key": "T",
    "label": "一段入口温度",
    "unit": "℃",
    "min": 360,
    "max": 660,
    "step": 5,
    "default": 450,
    "affects": [
      "acid",
      "eta",
      "so2",
      "mist"
    ],
    "description": "铜匠中控台滑块「一段入口温度」",
    "isAdvanced": false
  },
  {
    "key": "P",
    "label": "系统压力",
    "unit": "MPa",
    "min": 0.1,
    "max": 10,
    "step": 0.1,
    "default": 0.1,
    "affects": [
      "acid",
      "eta"
    ],
    "description": "铜匠中控台滑块「系统压力」",
    "isAdvanced": false
  },
  {
    "key": "c",
    "label": "吸收酸浓度",
    "unit": "%",
    "min": 96,
    "max": 99.6,
    "step": 0.1,
    "default": 98.3,
    "affects": [
      "acid",
      "eta"
    ],
    "description": "铜匠中控台滑块「吸收酸浓度」",
    "isAdvanced": false
  },
  {
    "key": "purify",
    "label": "净化（电除雾器）",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "acid",
      "eta",
      "so2",
      "mist"
    ],
    "description": "铜匠中控台开关「净化（电除雾器）」",
    "isAdvanced": false
  },
  {
    "key": "desulf",
    "label": "尾气脱硫",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "acid",
      "eta",
      "so2",
      "mist"
    ],
    "description": "铜匠中控台开关「尾气脱硫」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "acid",
    "label": "产酸量",
    "unit": "无量纲",
    "description": "主观测量：产酸量",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "eta",
    "label": "总转化率",
    "unit": "无量纲",
    "description": "测量口径：按硫计",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "so2",
    "label": "尾气 SO₂",
    "unit": "无量纲",
    "description": "测量口径：限 400",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "mist",
    "label": "硫酸雾",
    "unit": "无量纲",
    "description": "测量口径：限 30",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 2,
  subject: "chemistry",
  chapter: "第5章",
  chapterTitle: "化工生产中的重要非金属元素",
  section: "第1节",
  sectionTitle: "硫及其化合物",
  page: 2,
  figure: undefined,
  quote: "接触法为什么分这么多工段",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const sulfuricstepKernel: SimKernel = {
  id: "sulfuric-step",
  subject: "chemistry",
  grade: 10,
  semester: 2,
  title: "接触法制硫酸",
  description: "工业流程 | 2SO₂(g) + O₂(g) ⇌ 2SO₃(g) | 怎样把矿石里的硫，又快、又多、又省、又干净地变成硫酸？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
