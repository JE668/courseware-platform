/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：nitric-lab-step — 浓、稀硝酸的性质与氮氧化物的转化
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第二册 第5章 化工生产中的重要非金属元素 · 第2节 氮及其化合物（p.11）
 * 溯源引用：氮及其化合物
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "exp",
    "label": "实验工况",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "bub"
    ],
    "description": "铜匠中控台滑块「实验工况」",
    "isAdvanced": false
  },
  {
    "key": "air",
    "label": "吸入空气",
    "unit": "mL",
    "min": 0,
    "max": 30,
    "step": 10,
    "default": 0,
    "affects": [
      "phi",
      "bub",
      "V",
      "col"
    ],
    "description": "铜匠中控台滑块「吸入空气」",
    "isAdvanced": false
  },
  {
    "key": "metal",
    "label": "金属",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "bub"
    ],
    "description": "铜匠中控台开关「金属」",
    "isAdvanced": false
  },
  {
    "key": "cuIn",
    "label": "金属丝",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "phi",
      "bub",
      "V",
      "col"
    ],
    "description": "铜匠中控台开关「金属丝」",
    "isAdvanced": false
  },
  {
    "key": "tail",
    "label": "尾气吸收",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "phi",
      "bub",
      "V",
      "col"
    ],
    "description": "铜匠中控台开关「尾气吸收」",
    "isAdvanced": false
  },
  {
    "key": "dark",
    "label": "浓硝酸保存",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "phi",
      "bub",
      "V",
      "col"
    ],
    "description": "铜匠中控台开关「浓硝酸保存」",
    "isAdvanced": false
  },
  {
    "key": "shake",
    "label": "振荡注射器",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "phi",
      "bub",
      "V",
      "col"
    ],
    "description": "铜匠中控台开关「振荡注射器」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "phi",
    "label": "φ = NO₂ 体积分数",
    "unit": "mL",
    "description": "主观测量：φ = NO₂ 体积分数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "bub",
    "label": "反应快慢",
    "unit": "无量纲",
    "description": "测量口径：教材现象口径",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "V",
    "label": "注射器气体",
    "unit": "无量纲",
    "description": "测量口径：示意读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "col",
    "label": "溶液颜色",
    "unit": "无量纲",
    "description": "测量口径：教材第6题",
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
  section: "第2节",
  sectionTitle: "氮及其化合物",
  page: 11,
  figure: undefined,
  quote: "氮及其化合物",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const nitriclabstepKernel: SimKernel = {
  id: "nitric-lab-step",
  subject: "chemistry",
  grade: 10,
  semester: 2,
  title: "浓、稀硝酸的性质与氮氧化物的转化",
  description: "原理与现象 | Cu + 4HNO₃(浓) = Cu(NO₃)₂ + 2NO₂↑ + 2H₂O · 3NO₂ + H₂O = 2HNO₃ + NO | 同样是铜和硝酸，为什么一瓶冒红棕色气体、另一瓶什么颜色都没有？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
