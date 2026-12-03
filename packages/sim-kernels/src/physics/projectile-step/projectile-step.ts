/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：projectile-step — 实验：探究平抛运动的特点
 * 教材：人教版(2019)·普通高中教科书·物理 必修 第二册 第5章 抛体运动 · 第3节 实验：探究平抛运动的特点（p.10）
 * 溯源引用：会使用所提供的实验器材进行实验并获得数据
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "h",
    "label": "刻线",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "x",
      "k"
    ],
    "description": "铜匠中控台开关「刻线」",
    "isAdvanced": false
  },
  {
    "key": "board",
    "label": "挡板 / mm",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "v0",
      "x",
      "dxv",
      "k"
    ],
    "description": "铜匠中控台开关「挡板 / mm」",
    "isAdvanced": false
  },
  {
    "key": "level",
    "label": "末端水平",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "x",
      "k"
    ],
    "description": "铜匠中控台开关「末端水平」",
    "isAdvanced": false
  },
  {
    "key": "real",
    "label": "真实器材",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "x"
    ],
    "description": "铜匠中控台开关「真实器材」",
    "isAdvanced": false
  },
  {
    "key": "view",
    "label": "方格纸",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "x",
      "k"
    ],
    "description": "铜匠中控台开关「方格纸」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "v0",
    "label": "初速度 v₀",
    "unit": "m/s",
    "description": "主观测量：初速度 v₀",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "x",
    "label": "落点位移 x",
    "unit": "m",
    "description": "测量口径：读到 0.5 mm；默认工况锚点 191.66",
    "precision": 3,
    "isDerived": true,
    "anchor": 191.66,
    "anchorSource": "key"
  },
  {
    "key": "dxv",
    "label": "相邻 Δx",
    "unit": "无量纲",
    "description": "测量口径：两档之差",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "k",
    "label": "轨迹系数 k",
    "unit": "无量纲",
    "description": "测量口径：k = y/x²；默认工况锚点 4.9",
    "precision": 3,
    "isDerived": true,
    "anchor": 4.9,
    "anchorSource": "key"
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 2,
  subject: "physics",
  chapter: "第5章",
  chapterTitle: "抛体运动",
  section: "第3节",
  sectionTitle: "实验：探究平抛运动的特点",
  page: 10,
  figure: "图5.3-1",
  quote: "会使用所提供的实验器材进行实验并获得数据",
  edition: "人教版(2019)·普通高中教科书·物理 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const projectilestepKernel: SimKernel = {
  id: "projectile-step",
  subject: "physics",
  grade: 10,
  semester: 2,
  title: "实验：探究平抛运动的特点",
  description: "原理与现象 | x = v₀t　y = ½gt²（落点反解 v₀） | 只靠一只斜槽和一块挡板，能不能把平抛拆成两个分运动、量出初速度？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
