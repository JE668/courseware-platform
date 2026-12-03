/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：tectonic-step — 构造地貌的形成
 * 教材：人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础 第2章 地表形态的塑造 · 第2节 构造地貌的形成（p.26）
 * 溯源引用：强大挤压力下的塑性变形
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "squeeze",
    "label": "挤压力",
    "unit": "无量纲",
    "min": 10,
    "max": 100,
    "step": 5,
    "default": 50,
    "affects": [
      "dh",
      "amp",
      "relief",
      "offset"
    ],
    "description": "铜匠中控台滑块「挤压力」",
    "isAdvanced": false
  },
  {
    "key": "erode",
    "label": "剥蚀时间",
    "unit": "无量纲",
    "min": 0,
    "max": 4.5,
    "step": 0.5,
    "default": 0,
    "affects": [
      "dh",
      "amp",
      "relief",
      "offset"
    ],
    "description": "铜匠中控台滑块「剥蚀时间」",
    "isAdvanced": false
  },
  {
    "key": "fault",
    "label": "断层类型",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "dh",
      "amp",
      "relief",
      "offset"
    ],
    "description": "铜匠中控台滑块「断层类型」",
    "isAdvanced": false
  },
  {
    "key": "slip",
    "label": "水平错距",
    "unit": "无量纲",
    "min": 0,
    "max": 200,
    "step": 20,
    "default": 100,
    "affects": [
      "offset"
    ],
    "description": "铜匠中控台滑块「水平错距」",
    "isAdvanced": false
  },
  {
    "key": "throw",
    "label": "断层落差",
    "unit": "无量纲",
    "min": 0,
    "max": 160,
    "step": 20,
    "default": 60,
    "affects": [
      "dh",
      "amp",
      "relief",
      "offset"
    ],
    "description": "铜匠中控台滑块「断层落差」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "dh",
    "label": "背斜轴部 − 向斜槽部",
    "unit": "无量纲",
    "description": "主观测量：背斜轴部 − 向斜槽部",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "amp",
    "label": "褶皱振幅",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "relief",
    "label": "岩块高差",
    "unit": "m",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "offset",
    "label": "同层错开量",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "geography",
  chapter: "第2章",
  chapterTitle: "地表形态的塑造",
  section: "第2节",
  sectionTitle: "构造地貌的形成",
  page: 26,
  figure: "图2.15",
  quote: "强大挤压力下的塑性变形",
  edition: "人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const tectonicstepKernel: SimKernel = {
  id: "tectonic-step",
  subject: "geography",
  grade: 11,
  semester: 1,
  title: "构造地貌的形成",
  description: "原理与现象 | 挤压 → 褶皱 · 断裂 → 位移 | 青藏高原上为什么会找到阔叶树的叶子化石 —— 什么力量把地表抬起来、又把它切开？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
