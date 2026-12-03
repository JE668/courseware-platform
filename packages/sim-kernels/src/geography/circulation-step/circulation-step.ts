/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：circulation-step — 气压带、风带与三圈环流
 * 教材：人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础 第3章 大气的运动 · 第2节 气压带和风带（p.48）
 * 溯源引用：北半球的带跑到北边去
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "month",
    "label": "月份",
    "unit": "无量纲",
    "min": 1,
    "max": 12,
    "step": 1,
    "default": 3,
    "affects": [
      "decl",
      "shift",
      "subN",
      "rome"
    ],
    "description": "铜匠中控台滑块「月份」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "decl",
    "label": "太阳直射点纬度",
    "unit": "无量纲",
    "description": "主观测量：太阳直射点纬度",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "shift",
    "label": "带系平移",
    "unit": "无量纲",
    "description": "测量口径：示意",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "subN",
    "label": "副高（北）",
    "unit": "无量纲",
    "description": "测量口径：中心纬度",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "rome",
    "label": "罗马受控",
    "unit": "无量纲",
    "description": "测量口径：模型判定",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "geography",
  chapter: "第3章",
  chapterTitle: "大气的运动",
  section: "第2节",
  sectionTitle: "气压带和风带",
  page: 48,
  figure: "图3.10",
  quote: "北半球的带跑到北边去",
  edition: "人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const circulationstepKernel: SimKernel = {
  id: "circulation-step",
  subject: "geography",
  grade: 11,
  semester: 1,
  title: "气压带、风带与三圈环流",
  description: "原理与现象 | 受热不均 + 地转偏向力 | 麦哲伦船队为什么有的航段逆风、有的顺风，到了 30°S 附近却寸步难行？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
