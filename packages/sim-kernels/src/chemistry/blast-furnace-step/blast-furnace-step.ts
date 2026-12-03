/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：blast-furnace-step — 高炉炼铁
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第二册 第8章 化学与可持续发展 · 第1节 自然资源的开发利用（p.98）
 * 溯源引用：上部低温、下部高温
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "Tb",
    "label": "热风温度",
    "unit": "℃",
    "min": 900,
    "max": 1300,
    "step": 10,
    "default": 1200,
    "affects": [
      "P",
      "K",
      "eta",
      "R"
    ],
    "description": "铜匠中控台滑块「热风温度」",
    "isAdvanced": false
  },
  {
    "key": "L",
    "label": "石灰石用量",
    "unit": "kg/t",
    "min": 0,
    "max": 300,
    "step": 6,
    "default": 180,
    "affects": [
      "P",
      "K",
      "eta",
      "R"
    ],
    "description": "铜匠中控台滑块「石灰石用量」",
    "isAdvanced": false
  },
  {
    "key": "h",
    "label": "富氧率",
    "unit": "%",
    "min": 0,
    "max": 5,
    "step": 0.5,
    "default": 3,
    "affects": [
      "P",
      "K",
      "eta",
      "R"
    ],
    "description": "铜匠中控台滑块「富氧率」",
    "isAdvanced": false
  },
  {
    "key": "stove",
    "label": "热风炉",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "P",
      "K",
      "eta"
    ],
    "description": "铜匠中控台开关「热风炉」",
    "isAdvanced": false
  },
  {
    "key": "flux",
    "label": "石灰石",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "P",
      "K",
      "eta",
      "R"
    ],
    "description": "铜匠中控台开关「石灰石」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "P",
    "label": "铁水产量",
    "unit": "无量纲",
    "description": "主观测量：铁水产量",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "K",
    "label": "焦比",
    "unit": "无量纲",
    "description": "测量口径：达标 ≤ 360",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "eta",
    "label": "CO 利用率",
    "unit": "%",
    "description": "测量口径：炉顶煤气",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "R",
    "label": "炉渣碱度",
    "unit": "无量纲",
    "description": "测量口径：1.00–1.30",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 2,
  subject: "chemistry",
  chapter: "第8章",
  chapterTitle: "化学与可持续发展",
  section: "第1节",
  sectionTitle: "自然资源的开发利用",
  page: 98,
  figure: undefined,
  quote: "上部低温、下部高温",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const blastfurnacestepKernel: SimKernel = {
  id: "blast-furnace-step",
  subject: "chemistry",
  grade: 10,
  semester: 2,
  title: "高炉炼铁",
  description: "工业流程 | Fe₂O₃(s) + 3CO(g) → 2Fe(s) + 3CO₂(g) | 一堆矿石从炉顶倒下去，怎么几小时后就变成一股铁水，还越省越好？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
