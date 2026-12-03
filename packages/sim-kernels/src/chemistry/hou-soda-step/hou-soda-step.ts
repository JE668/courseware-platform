/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：hou-soda-step — 侯氏制碱
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第一册 第2章 海水中的重要元素——钠和氯 · 第1节 钠及其化合物（p.34）
 * 溯源引用：联合制碱的『联合
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "Tc",
    "label": "碳化温度",
    "unit": "℃",
    "min": 10,
    "max": 60,
    "step": 1,
    "default": 30,
    "affects": [
      "etaPre",
      "etaCalc"
    ],
    "description": "铜匠中控台滑块「碳化温度」",
    "isAdvanced": false
  },
  {
    "key": "Tk",
    "label": "煅烧温度",
    "unit": "℃",
    "min": 100,
    "max": 360,
    "step": 1,
    "default": 200,
    "affects": [
      "rate",
      "etaPre",
      "etaCalc",
      "etaCry"
    ],
    "description": "铜匠中控台滑块「煅烧温度」",
    "isAdvanced": false
  },
  {
    "key": "Tl",
    "label": "冷析温度",
    "unit": "℃",
    "min": 0,
    "max": 40,
    "step": 1,
    "default": 10,
    "affects": [
      "etaCry"
    ],
    "description": "铜匠中控台滑块「冷析温度」",
    "isAdvanced": false
  },
  {
    "key": "amm",
    "label": "吸氨",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "rate",
      "etaPre",
      "etaCalc",
      "etaCry"
    ],
    "description": "铜匠中控台开关「吸氨」",
    "isAdvanced": false
  },
  {
    "key": "cyc",
    "label": "CO₂ 回收",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "rate",
      "etaPre",
      "etaCalc",
      "etaCry"
    ],
    "description": "铜匠中控台开关「CO₂ 回收」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "rate",
    "label": "纯碱产量",
    "unit": "无量纲",
    "description": "主观测量：纯碱产量",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "etaPre",
    "label": "析出率",
    "unit": "无量纲",
    "description": "测量口径：插值设定",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "etaCalc",
    "label": "分解率",
    "unit": "无量纲",
    "description": "测量口径：分段设定",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "etaCry",
    "label": "结晶率",
    "unit": "无量纲",
    "description": "测量口径：同离子设定",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "chemistry",
  chapter: "第2章",
  chapterTitle: "海水中的重要元素——钠和氯",
  section: "第1节",
  sectionTitle: "钠及其化合物",
  page: 34,
  figure: undefined,
  quote: "联合制碱的『联合",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const housodastepKernel: SimKernel = {
  id: "hou-soda-step",
  subject: "chemistry",
  grade: 10,
  semester: 1,
  title: "侯氏制碱",
  description: "工业流程 | NaCl + NH₃ + CO₂ + H₂O → NaHCO₃↓ + NH₄Cl | 怎样用食盐和氨造出纯碱，还顺手拿到氮肥？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
