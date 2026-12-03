/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：chlorine-step — 氯气的制备及性质
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第一册 第2章 海水中的重要元素——钠和氯 · 第2节 氯及其化合物（p.44）
 * 溯源引用：发生 → 收集 → 尾气
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "rate",
    "label": "浓盐酸滴加速率",
    "unit": "滴/min",
    "min": 0,
    "max": 60,
    "step": 5,
    "default": 40,
    "affects": [
      "purity",
      "r",
      "ph",
      "ccl"
    ],
    "description": "铜匠中控台滑块「浓盐酸滴加速率」",
    "isAdvanced": false
  },
  {
    "key": "light",
    "label": "光照时间",
    "unit": "s",
    "min": 0,
    "max": 150,
    "step": 10,
    "default": 0,
    "affects": [
      "purity",
      "r",
      "ph",
      "ccl"
    ],
    "description": "铜匠中控台滑块「光照时间」",
    "isAdvanced": false
  },
  {
    "key": "heat",
    "label": "加热",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "purity",
      "r",
      "ph",
      "ccl"
    ],
    "description": "铜匠中控台开关「加热」",
    "isAdvanced": false
  },
  {
    "key": "salt",
    "label": "饱和食盐水除 HCl",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "purity",
      "r",
      "ph",
      "ccl"
    ],
    "description": "铜匠中控台开关「饱和食盐水除 HCl」",
    "isAdvanced": false
  },
  {
    "key": "dry",
    "label": "浓硫酸干燥",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "purity",
      "r",
      "ph",
      "ccl"
    ],
    "description": "铜匠中控台开关「浓硫酸干燥」",
    "isAdvanced": false
  },
  {
    "key": "tail",
    "label": "NaOH 尾气吸收",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "purity",
      "r",
      "ph",
      "ccl"
    ],
    "description": "铜匠中控台开关「NaOH 尾气吸收」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "purity",
    "label": "集气瓶纯度",
    "unit": "%",
    "description": "主观测量：集气瓶纯度",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "r",
    "label": "Cl₂ 产生速率",
    "unit": "m/s",
    "description": "测量口径：课件设定",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "ph",
    "label": "氯水 pH",
    "unit": "无量纲",
    "description": "测量口径：图 2-16",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "ccl",
    "label": "氯水 c(Cl⁻)",
    "unit": "mol/L",
    "description": "测量口径：图 2-16",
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
  section: "第2节",
  sectionTitle: "氯及其化合物",
  page: 44,
  figure: undefined,
  quote: "发生 → 收集 → 尾气",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const chlorinestepKernel: SimKernel = {
  id: "chlorine-step",
  subject: "chemistry",
  grade: 10,
  semester: 1,
  title: "氯气的制备及性质",
  description: "原理与现象 | MnO₂ + 4HCl(浓) —△→ MnCl₂ + Cl₂↑ + 2H₂O | 要一瓶干燥、纯净的氯气，装置里每一段各管什么？少一段会怎样？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
