/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：ball-stick-step — 搭建球棍模型认识有机化合物分子结构
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第二册 第7章 有机化合物 · 第1节 认识有机化合物（p.60）
 * 溯源引用：物质结构与性质
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "mol",
    "label": "当前分子",
    "unit": "无量纲",
    "min": 0,
    "max": 6,
    "step": 1,
    "default": 0,
    "affects": [
      "ang",
      "na",
      "lcc",
      "form"
    ],
    "description": "铜匠中控台滑块「当前分子」",
    "isAdvanced": false
  },
  {
    "key": "rot",
    "label": "C—C 单键旋转角",
    "unit": "°",
    "min": 0,
    "max": 360,
    "step": 5,
    "default": 0,
    "affects": [
      "ang"
    ],
    "description": "铜匠中控台滑块「C—C 单键旋转角」",
    "isAdvanced": false
  },
  {
    "key": "branch",
    "label": "支链",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "ang",
      "na",
      "form"
    ],
    "description": "铜匠中控台开关「支链」",
    "isAdvanced": false
  },
  {
    "key": "fill",
    "label": "空间填充模型",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "ang"
    ],
    "description": "铜匠中控台开关「空间填充模型」",
    "isAdvanced": false
  },
  {
    "key": "cl",
    "label": "氯取代",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "ang",
      "na",
      "lcc",
      "form"
    ],
    "description": "铜匠中控台开关「氯取代」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "ang",
    "label": "键角",
    "unit": "无量纲",
    "description": "主观测量：键角",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "na",
    "label": "原子数",
    "unit": "无量纲",
    "description": "测量口径：个数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "lcc",
    "label": "碳碳键长",
    "unit": "无量纲",
    "description": "测量口径：教材值",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "form",
    "label": "分子式",
    "unit": "无量纲",
    "description": "测量口径：按事实表",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 2,
  subject: "chemistry",
  chapter: "第7章",
  chapterTitle: "有机化合物",
  section: "第1节",
  sectionTitle: "认识有机化合物",
  page: 60,
  figure: undefined,
  quote: "物质结构与性质",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const ballstickstepKernel: SimKernel = {
  id: "ball-stick-step",
  subject: "chemistry",
  grade: 10,
  semester: 2,
  title: "搭建球棍模型认识有机化合物分子结构",
  description: "原理与现象模拟 | 碳四价：每个碳成 4 个共价键 | 分子画在纸上是平的，真实的三维形状到底是什么样？搭一座球棍模型能看出什么？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
