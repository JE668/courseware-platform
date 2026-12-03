/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：electrolysis-step — 电解原理：电解氯化铜溶液与饱和食盐水
 * 教材：人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理 第4章 化学反应与电能 · 第2节 电解池（p.104）
 * 溯源引用：25% 溶液
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "bath",
    "label": "电解质",
    "unit": "无量纲",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "ind"
    ],
    "description": "铜匠中控台滑块「电解质」",
    "isAdvanced": false
  },
  {
    "key": "I",
    "label": "电流",
    "unit": "A",
    "min": 0.05,
    "max": 0.5,
    "step": 0.05,
    "default": 0.2,
    "affects": [
      "ind",
      "I"
    ],
    "description": "铜匠中控台滑块「电流」",
    "isAdvanced": false
  },
  {
    "key": "t",
    "label": "通电时间",
    "unit": "s",
    "min": 0,
    "max": 1800,
    "step": 30,
    "default": 0,
    "affects": [
      "I"
    ],
    "description": "铜匠中控台滑块「通电时间」",
    "isAdvanced": false
  },
  {
    "key": "pwr",
    "label": "直流电源",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "ind"
    ],
    "description": "铜匠中控台开关「直流电源」",
    "isAdvanced": false
  },
  {
    "key": "cuAnode",
    "label": "① 站阳极材料",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "I",
      "cath",
      "an",
      "ind"
    ],
    "description": "铜匠中控台开关「① 站阳极材料」",
    "isAdvanced": false
  },
  {
    "key": "phen",
    "label": "阴极区已滴酚酞",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "I",
      "cath",
      "an",
      "ind"
    ],
    "description": "铜匠中控台开关「阴极区已滴酚酞」",
    "isAdvanced": false
  },
  {
    "key": "ki",
    "label": "① 站阳极口湿润碘化钾淀粉试纸",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "I",
      "cath",
      "an",
      "ind"
    ],
    "description": "铜匠中控台开关「① 站阳极口湿润碘化钾淀粉试纸」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "I",
    "label": "电流表读数",
    "unit": "A",
    "description": "主观测量：电流表读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "cath",
    "label": "阴极产物",
    "unit": "无量纲",
    "description": "测量口径：示意读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "an",
    "label": "阳极产物",
    "unit": "无量纲",
    "description": "测量口径：示意读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "ind",
    "label": "现象",
    "unit": "无量纲",
    "description": "测量口径：文字读数",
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
  quote: "25% 溶液",
  edition: "人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const electrolysisstepKernel: SimKernel = {
  id: "electrolysis-step",
  subject: "chemistry",
  grade: 11,
  semester: 1,
  title: "电解原理：电解氯化铜溶液与饱和食盐水",
  description: "原理与现象 | Cu²⁺ + 2Cl⁻ =电解= Cu + Cl₂↑ ｜ 2Cl⁻ + 2H₂O =电解= Cl₂↑ + H₂↑ + 2OH⁻ | 同一个直流电源，为什么电解氯化铜溶液得到铜和氯气，电解饱和食盐水却得到氢气、氯气和氢氧化钠？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
