/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：chlor-alkali-step — 氯碱工业
 * 教材：人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理 第4章 化学反应与电能 · 第2节 电解池（p.104）
 * 溯源引用：电解饱和食盐水得到什么
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "i",
    "label": "电流密度",
    "unit": "kA/m²",
    "min": 1,
    "max": 7,
    "step": 0.1,
    "default": 3.3,
    "affects": [
      "W",
      "U"
    ],
    "description": "铜匠中控台滑块「电流密度」",
    "isAdvanced": false
  },
  {
    "key": "t",
    "label": "槽温",
    "unit": "℃",
    "min": 80,
    "max": 95,
    "step": 1,
    "default": 90,
    "affects": [
      "W",
      "U"
    ],
    "description": "铜匠中控台滑块「槽温」",
    "isAdvanced": false
  },
  {
    "key": "purify",
    "label": "盐水精制",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "P",
      "W",
      "U",
      "eta"
    ],
    "description": "铜匠中控台开关「盐水精制」",
    "isAdvanced": false
  },
  {
    "key": "mem",
    "label": "离子交换膜",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "U",
      "eta"
    ],
    "description": "铜匠中控台开关「离子交换膜」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "P",
    "label": "产碱速率",
    "unit": "m/s",
    "description": "主观测量：产碱速率",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "W",
    "label": "吨碱直流电耗",
    "unit": "无量纲",
    "description": "测量口径：折百",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "U",
    "label": "槽电压",
    "unit": "V",
    "description": "测量口径：线性拟合",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "eta",
    "label": "电流效率",
    "unit": "kA/m²",
    "description": "课件读数",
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
  section: "第2节",
  sectionTitle: "电解池",
  page: 104,
  figure: undefined,
  quote: "电解饱和食盐水得到什么",
  edition: "人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const chloralkalistepKernel: SimKernel = {
  id: "chlor-alkali-step",
  subject: "chemistry",
  grade: 11,
  semester: 1,
  title: "氯碱工业",
  description: "工业流程 | 2NaCl + 2H₂O --通电--> 2NaOH + H₂↑ + Cl₂↑ | 同样的电，怎样换来更多烧碱、更少电耗，又不出事故？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
