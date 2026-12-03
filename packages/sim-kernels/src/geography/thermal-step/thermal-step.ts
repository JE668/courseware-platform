/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：thermal-step — 大气热力环流
 * 教材：人教版(2019)·普通高中教科书·地理 必修 第一册 第2章 地球上的大气 · 第2节 大气受热过程和大气运动（p.34）
 * 溯源引用：近地面低压、上空高压
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "dT",
    "label": "温差",
    "unit": "K",
    "min": 0,
    "max": 10,
    "step": 0.5,
    "default": 5,
    "affects": [
      "u",
      "dP",
      "dir",
      "grad"
    ],
    "description": "铜匠中控台滑块「温差」",
    "isAdvanced": false
  },
  {
    "key": "night",
    "label": "昼夜",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "dir",
      "dP",
      "grad"
    ],
    "description": "铜匠中控台开关「昼夜」",
    "isAdvanced": false
  },
  {
    "key": "site",
    "label": "污染企业位置",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "u",
      "dP",
      "grad",
      "dir"
    ],
    "description": "铜匠中控台开关「污染企业位置」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "u",
    "label": "近地面风速",
    "unit": "无量纲",
    "description": "主观测量：近地面风速",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dP",
    "label": "气压差",
    "unit": "h",
    "description": "测量口径：hPa · 按公式",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "grad",
    "label": "气压梯度",
    "unit": "h",
    "description": "测量口径：hPa/百 km",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dir",
    "label": "近地面风",
    "unit": "无量纲",
    "description": "测量口径：按公式",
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
  figure: "图2.11",
  quote: "近地面低压、上空高压",
  edition: "人教版(2019)·普通高中教科书·地理 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const thermalstepKernel: SimKernel = {
  id: "thermal-step",
  subject: "geography",
  grade: 10,
  semester: 1,
  title: "大气热力环流",
  description: "原理与现象 | 温差 → 升降 → 气压差 → 风 → 环流 | 台湾海峡两岸的风向，为什么一天里会反过来？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
