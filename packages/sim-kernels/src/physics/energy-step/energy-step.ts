/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：energy-step — 实验：验证机械能守恒定律
 * 教材：人教版(2019)·普通高中教科书·物理 必修 第二册 第8章 机械能守恒定律 · 第5节 实验：验证机械能守恒定律（p.95）
 * 溯源引用：会使用所提供的实验器材进行实验并获得数据
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "mass",
    "label": "质量",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "v",
      "h",
      "dEp",
      "dEk"
    ],
    "description": "铜匠中控台开关「质量」",
    "isAdvanced": false
  },
  {
    "key": "spot",
    "label": "测点",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "v",
      "h",
      "dEp",
      "dEk"
    ],
    "description": "铜匠中控台开关「测点」",
    "isAdvanced": false
  },
  {
    "key": "mode",
    "label": "器材",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "v",
      "h",
      "dEp",
      "dEk"
    ],
    "description": "铜匠中控台开关「器材」",
    "isAdvanced": false
  },
  {
    "key": "power",
    "label": "计时器电源",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "v",
      "h",
      "dEp",
      "dEk",
      "slope"
    ],
    "description": "铜匠中控台开关「计时器电源」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "v",
    "label": "B 点速度 v",
    "unit": "m/s",
    "description": "主观测量：B 点速度 v；默认工况锚点 1.96",
    "precision": 3,
    "isDerived": true,
    "anchor": 1.96,
    "anchorSource": "key"
  },
  {
    "key": "h",
    "label": "h_B 高度",
    "unit": "m",
    "description": "测量口径：刻度尺",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dEp",
    "label": "ΔEp",
    "unit": "mg",
    "description": "测量口径：mgh_B；默认工况锚点 0.3842",
    "precision": 3,
    "isDerived": true,
    "anchor": 0.3842,
    "anchorSource": "label"
  },
  {
    "key": "dEk",
    "label": "ΔEk",
    "unit": "无量纲",
    "description": "测量口径：½mv_B²；默认工况锚点 0.3842",
    "precision": 3,
    "isDerived": true,
    "anchor": 0.3842,
    "anchorSource": "label"
  },
  {
    "key": "slope",
    "label": "k 斜率",
    "unit": "无量纲",
    "description": "测量口径：过原点",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 2,
  subject: "physics",
  chapter: "第8章",
  chapterTitle: "机械能守恒定律",
  section: "第5节",
  sectionTitle: "实验：验证机械能守恒定律",
  page: 95,
  figure: "图8.5-1",
  quote: "会使用所提供的实验器材进行实验并获得数据",
  edition: "人教版(2019)·普通高中教科书·物理 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const energystepKernel: SimKernel = {
  id: "energy-step",
  subject: "physics",
  grade: 10,
  semester: 2,
  title: "实验：验证机械能守恒定律",
  description: "原理与现象 | ½v² = gh（纸带测速度） | 重物下落时，减少的重力势能是不是正好变成了增加的动能？一条纸带能不能把这件事量出来？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
