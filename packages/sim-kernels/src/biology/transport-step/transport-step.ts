/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：transport-step — 物质跨膜运输
 * 教材：人教版(2019)·普通高中教科书·生物学 必修 1 分子与细胞 第4章 细胞的物质输入和输出 · 第1节 被动运输（p.62）
 * 溯源引用：消耗 ATP
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "C",
    "label": "外界浓度",
    "unit": "相对",
    "min": 0,
    "max": 120,
    "step": 5,
    "default": 120,
    "affects": [
      "mode",
      "dir",
      "energy"
    ],
    "description": "铜匠中控台滑块「外界浓度」",
    "isAdvanced": false
  },
  {
    "key": "N",
    "label": "载体蛋白数量",
    "unit": "个",
    "min": 0,
    "max": 10,
    "step": 1,
    "default": 5,
    "affects": [
      "J",
      "mode",
      "dir",
      "energy"
    ],
    "description": "铜匠中控台滑块「载体蛋白数量」",
    "isAdvanced": false
  },
  {
    "key": "sub",
    "label": "sub",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "J",
      "mode",
      "dir",
      "energy"
    ],
    "description": "铜匠中控台开关「sub」",
    "isAdvanced": false
  },
  {
    "key": "atp",
    "label": "供能",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "mode",
      "dir",
      "energy",
      "J"
    ],
    "description": "铜匠中控台开关「供能」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "J",
    "label": "净流量",
    "unit": "无量纲",
    "description": "主观测量：净流量",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "mode",
    "label": "方式",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dir",
    "label": "方向",
    "unit": "无量纲",
    "description": "测量口径：设定",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "energy",
    "label": "能量",
    "unit": "J",
    "description": "测量口径：教材",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "biology",
  chapter: "第4章",
  chapterTitle: "细胞的物质输入和输出",
  section: "第1节",
  sectionTitle: "被动运输",
  page: 62,
  figure: "图4-5",
  quote: "消耗 ATP",
  edition: "人教版(2019)·普通高中教科书·生物学 必修 1 分子与细胞",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const transportstepKernel: SimKernel = {
  id: "transport-step",
  subject: "biology",
  grade: 10,
  semester: 1,
  title: "物质跨膜运输",
  description: "原理与现象 | 顺浓度 + 要蛋白 → 协助扩散；逆浓度 + 耗能 → 主动运输 | 同一片细胞膜，为什么氧能自己穿过去、葡萄糖要好几个蛋白帮忙、K⁺ 还能逆着浓度往里走？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
