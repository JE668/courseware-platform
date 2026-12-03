/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：insolation-step — 太阳直射点的回归运动与四季、五带
 * 教材：人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础 第1章 地球的运动 · 第2节 地球运动的地理意义（p.7）
 * 溯源引用：逐渐南移 / 逐渐北返
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "doy",
    "label": "日期",
    "unit": "无量纲",
    "min": 1,
    "max": 365,
    "step": 1,
    "default": 172,
    "affects": [
      "decl",
      "noonAlt",
      "zone"
    ],
    "description": "铜匠中控台滑块「日期」",
    "isAdvanced": false
  },
  {
    "key": "lat",
    "label": "观测点纬度",
    "unit": " °",
    "min": -90,
    "max": 90,
    "step": 5,
    "default": 40,
    "affects": [
      "decl"
    ],
    "description": "铜匠中控台滑块「观测点纬度」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "noonAlt",
    "label": "正午太阳高度",
    "unit": "m",
    "description": "主观测量：正午太阳高度；默认工况锚点 66.6",
    "precision": 3,
    "isDerived": true,
    "anchor": 66.6,
    "anchorSource": "label"
  },
  {
    "key": "decl",
    "label": "直射点纬度",
    "unit": "无量纲",
    "description": "测量口径：近似值",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "zone",
    "label": "五带",
    "unit": "无量纲",
    "description": "测量口径：±23°26′",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "season",
    "label": "当地季节",
    "unit": "无量纲",
    "description": "测量口径：3–5 春 …",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "geography",
  chapter: "第1章",
  chapterTitle: "地球的运动",
  section: "第2节",
  sectionTitle: "地球运动的地理意义",
  page: 7,
  figure: undefined,
  quote: "逐渐南移 / 逐渐北返",
  edition: "人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const insolationstepKernel: SimKernel = {
  id: "insolation-step",
  subject: "geography",
  grade: 11,
  semester: 1,
  title: "太阳直射点的回归运动与四季、五带",
  description: "原理与现象 | a = 90° − |φ − δ| | 学校所在地的正午太阳高度和正午太阳方向，一年里为什么有规律地变化？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
