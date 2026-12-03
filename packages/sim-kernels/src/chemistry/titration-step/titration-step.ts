/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：titration-step — 强酸与强碱的中和滴定
 * 教材：人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理 第3章 水溶液中的离子反应与平衡 · 第2节 水的电离和溶液的 pH（p.63）
 * 溯源引用：粉红刚好变无色
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "V",
    "label": "加入 HCl 的体积（粗滴）",
    "unit": "mL",
    "min": 0,
    "max": 40,
    "step": 0.1,
    "default": 0,
    "affects": [
      "pH"
    ],
    "description": "铜匠中控台滑块「加入 HCl 的体积（粗滴）」",
    "isAdvanced": false
  },
  {
    "key": "dV",
    "label": "半滴微调（−0.20…+0.20）",
    "unit": "mL",
    "min": -0.2,
    "max": 0.2,
    "step": 0.01,
    "default": 0,
    "affects": [
      "pH"
    ],
    "description": "铜匠中控台滑块「半滴微调（−0.20…+0.20）」",
    "isAdvanced": false
  },
  {
    "key": "read",
    "label": "读数方式",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "pH"
    ],
    "description": "铜匠中控台滑块「读数方式」",
    "isAdvanced": false
  },
  {
    "key": "ind",
    "label": "指示剂",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "pH",
      "Vread"
    ],
    "description": "铜匠中控台开关「指示剂」",
    "isAdvanced": false
  },
  {
    "key": "rinse",
    "label": "酸式滴定管润洗",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "pH",
      "Vread",
      "cCalc",
      "stat"
    ],
    "description": "铜匠中控台开关「酸式滴定管润洗」",
    "isAdvanced": false
  },
  {
    "key": "bubble",
    "label": "尖嘴气泡",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "pH",
      "Vread",
      "cCalc",
      "stat"
    ],
    "description": "铜匠中控台开关「尖嘴气泡」",
    "isAdvanced": false
  },
  {
    "key": "flask",
    "label": "锥形瓶",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "pH",
      "Vread"
    ],
    "description": "铜匠中控台开关「锥形瓶」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "pH",
    "label": "锥形瓶 pH",
    "unit": "无量纲",
    "description": "主观测量：锥形瓶 pH",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "Vread",
    "label": "滴定管末读数",
    "unit": "无量纲",
    "description": "测量口径：0.01 mL 估读",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "cCalc",
    "label": "算出的浓度",
    "unit": "mol/L",
    "description": "测量口径：课件设定",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "stat",
    "label": "终点判断",
    "unit": "无量纲",
    "description": "测量口径：指示剂变色",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "chemistry",
  chapter: "第3章",
  chapterTitle: "水溶液中的离子反应与平衡",
  section: "第2节",
  sectionTitle: "水的电离和溶液的 pH",
  page: 63,
  figure: undefined,
  quote: "粉红刚好变无色",
  edition: "人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const titrationstepKernel: SimKernel = {
  id: "titration-step",
  subject: "chemistry",
  grade: 11,
  semester: 1,
  title: "强酸与强碱的中和滴定",
  description: "原理与现象 | HCl + NaOH = NaCl + H₂O · c(NaOH) = c(HCl)·V(HCl) / V(NaOH) | 前面加了 20 多毫升几乎看不出变化，为什么最后半滴颜色就全变了？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
