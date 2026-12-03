/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：enzyme-step — 影响酶活性的条件
 * 教材：人教版(2019)·普通高中教科书·生物学 必修 1 分子与细胞 第5章 细胞的能量供应和利用 · 第1节 降低化学反应活化能的酶（p.76）
 * 溯源引用：一个变量一组对照
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "T",
    "label": "水浴温度",
    "unit": "℃",
    "min": 0,
    "max": 70,
    "step": 1,
    "default": 37,
    "affects": [
      "act",
      "iod",
      "bub",
      "st"
    ],
    "description": "铜匠中控台滑块「水浴温度」",
    "isAdvanced": false
  },
  {
    "key": "pH",
    "label": "溶液 pH",
    "unit": "无量纲",
    "min": 2,
    "max": 12,
    "step": 0.1,
    "default": 6.8,
    "affects": [
      "iod",
      "bub"
    ],
    "description": "铜匠中控台滑块「溶液 pH」",
    "isAdvanced": false
  },
  {
    "key": "pre",
    "label": "预处理",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "act",
      "iod",
      "bub",
      "st"
    ],
    "description": "铜匠中控台开关「预处理」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "act",
    "label": "相对酶活性",
    "unit": "无量纲",
    "description": "主观测量：相对酶活性",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "iod",
    "label": "碘液显色",
    "unit": "无量纲",
    "description": "测量口径：温度站",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "bub",
    "label": "气泡速率",
    "unit": "m/s",
    "description": "测量口径：pH 站",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "st",
    "label": "酶的状态",
    "unit": "无量纲",
    "description": "测量口径：p.84",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "biology",
  chapter: "第5章",
  chapterTitle: "细胞的能量供应和利用",
  section: "第1节",
  sectionTitle: "降低化学反应活化能的酶",
  page: 76,
  figure: undefined,
  quote: "一个变量一组对照",
  edition: "人教版(2019)·普通高中教科书·生物学 必修 1 分子与细胞",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const enzymestepKernel: SimKernel = {
  id: "enzyme-step",
  subject: "biology",
  grade: 10,
  semester: 1,
  title: "影响酶活性的条件",
  description: "原理与现象 | 温度、pH 偏离最适 → 活性降低；过酸过碱或温度过高 → 永久失活 | 同一支酶，为什么放进沸水里就再也救不回来，放进冰水里却还能醒过来？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
