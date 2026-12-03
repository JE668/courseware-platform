/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：conductivity-step — 电解质的电离与溶液导电性、离子反应的实质
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第一册 第1章 物质及其变化 · 第2节 离子反应（p.14）
 * 溯源引用：KNO₃ 固体不导电所以不是电解质
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "sub",
    "label": "物质",
    "unit": "无量纲",
    "min": 0,
    "max": 6,
    "step": 1,
    "default": 1,
    "affects": [
      "I",
      "ions",
      "kappaM",
      "major"
    ],
    "description": "铜匠中控台滑块「物质」",
    "isAdvanced": false
  },
  {
    "key": "form",
    "label": "形态",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 1,
    "affects": [
      "I",
      "ions",
      "kappaM",
      "major"
    ],
    "description": "铜匠中控台滑块「形态」",
    "isAdvanced": false
  },
  {
    "key": "c",
    "label": "浓度",
    "unit": "mol/L",
    "min": 0.05,
    "max": 1,
    "step": 0.05,
    "default": 0.1,
    "affects": [
      "I",
      "ions",
      "kappaM",
      "major"
    ],
    "description": "铜匠中控台滑块「浓度」",
    "isAdvanced": false
  },
  {
    "key": "V",
    "label": "滴入体积",
    "unit": "mL",
    "min": 0,
    "max": 20,
    "step": 0.5,
    "default": 0,
    "affects": [
      "I",
      "ions",
      "kappaM",
      "major"
    ],
    "description": "铜匠中控台滑块「滴入体积」",
    "isAdvanced": false
  },
  {
    "key": "acid",
    "label": "滴定剂",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "I",
      "ions",
      "kappaM",
      "major"
    ],
    "description": "铜匠中控台开关「滴定剂」",
    "isAdvanced": false
  },
  {
    "key": "pwr",
    "label": "电源",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "I",
      "ions",
      "kappaM",
      "major"
    ],
    "description": "铜匠中控台开关「电源」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "I",
    "label": "电流表读数 I",
    "unit": "A",
    "description": "主观测量：电流表读数 I",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "ions",
    "label": "离子能否移动",
    "unit": "无量纲",
    "description": "测量口径：由形态决定",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "kappaM",
    "label": "电导率 κ",
    "unit": "无量纲",
    "description": "测量口径：课件设定",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "major",
    "label": "主要离子",
    "unit": "无量纲",
    "description": "测量口径：文字读数",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "chemistry",
  chapter: "第1章",
  chapterTitle: "物质及其变化",
  section: "第2节",
  sectionTitle: "离子反应",
  page: 14,
  figure: undefined,
  quote: "KNO₃ 固体不导电所以不是电解质",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const conductivitystepKernel: SimKernel = {
  id: "conductivity-step",
  subject: "chemistry",
  grade: 10,
  semester: 1,
  title: "电解质的电离与溶液导电性、离子反应的实质",
  description: "原理与现象 | 电解质 → 电离 → 自由移动的离子 → 导电；Ba²⁺ + SO₄²⁻ = BaSO₄↓ | 干手、湿手都是同一只手，为什么湿了反而容易触电？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
