/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：wind-step — 大气的水平运动——风
 * 教材：人教版(2019)·普通高中教科书·地理 必修 第一册 第2章 地球上的大气 · 第2节 大气受热过程和大气运动（p.34）
 * 溯源引用：垂直等压线、高压→低压
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "d",
    "label": "等压线间距",
    "unit": "km",
    "min": 100,
    "max": 300,
    "step": 10,
    "default": 200,
    "affects": [
      "v",
      "grad"
    ],
    "description": "铜匠中控台滑块「等压线间距」",
    "isAdvanced": false
  },
  {
    "key": "fric",
    "label": "摩擦系数",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 0.05,
    "default": 0.6,
    "affects": [
      "v",
      "grad"
    ],
    "description": "铜匠中控台滑块「摩擦系数」",
    "isAdvanced": false
  },
  {
    "key": "hemi",
    "label": "半球",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "v",
      "grad"
    ],
    "description": "铜匠中控台开关「半球」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "v",
    "label": "风速",
    "unit": "无量纲",
    "description": "主观测量：风速",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "grad",
    "label": "气压梯度",
    "unit": "h",
    "description": "测量口径：hPa/100km",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "alpha",
    "label": "夹角°",
    "unit": "无量纲",
    "description": "测量口径：与等压线",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "theta",
    "label": "偏转角°",
    "unit": "°",
    "description": "测量口径：与梯度力",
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
  figure: "图2.15",
  quote: "垂直等压线、高压→低压",
  edition: "人教版(2019)·普通高中教科书·地理 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const windstepKernel: SimKernel = {
  id: "wind-step",
  subject: "geography",
  grade: 10,
  semester: 1,
  title: "大气的水平运动——风",
  description: "原理与现象 | 气压梯度力 → 偏向力 → 摩擦力 → 风 | 天气图上的风，为什么不是从高压直直吹向低压？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
