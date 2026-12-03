/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：emf-step — 测电源电动势和内阻
 * 教材：人教版(2019)·普通高中教科书·物理 必修 第三册 第12章 电能 能量守恒定律 · 第3节 实验：电池电动势和内阻的测量（p.89）
 * 溯源引用：电池 + 开关
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "R",
    "label": "变阻器接入电阻 R",
    "unit": "Ω",
    "min": 2,
    "max": 20,
    "step": 0.5,
    "default": 8,
    "affects": [
      "U",
      "I"
    ],
    "description": "铜匠中控台滑块「变阻器接入电阻 R」",
    "isAdvanced": false
  },
  {
    "key": "closed",
    "label": "总开关",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "U",
      "I",
      "Rnow",
      "n"
    ],
    "description": "铜匠中控台开关「总开关」",
    "isAdvanced": false
  },
  {
    "key": "alt",
    "label": "接法",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "U",
      "I"
    ],
    "description": "铜匠中控台开关「接法」",
    "isAdvanced": false
  },
  {
    "key": "real",
    "label": "电表",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "U",
      "I"
    ],
    "description": "铜匠中控台开关「电表」",
    "isAdvanced": false
  },
  {
    "key": "fromZero",
    "label": "纵轴",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "U",
      "I"
    ],
    "description": "铜匠中控台开关「纵轴」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "U",
    "label": "U",
    "unit": "V",
    "description": "主观测量：U；默认工况锚点 0",
    "precision": 3,
    "isDerived": true,
    "anchor": 0,
    "anchorSource": "label"
  },
  {
    "key": "I",
    "label": "电流 I",
    "unit": "A",
    "description": "测量口径：电流表读数；默认工况锚点 0",
    "precision": 3,
    "isDerived": true,
    "anchor": 0,
    "anchorSource": "key"
  },
  {
    "key": "Rnow",
    "label": "接入电阻 R",
    "unit": "Ω",
    "description": "测量口径：滑片位置",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "n",
    "label": "已记录组数",
    "unit": "无量纲",
    "description": "测量口径：记录表",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "physics",
  chapter: "第12章",
  chapterTitle: "电能 能量守恒定律",
  section: "第3节",
  sectionTitle: "实验：电池电动势和内阻的测量",
  page: 89,
  figure: "图12.3-1",
  quote: "电池 + 开关",
  edition: "人教版(2019)·普通高中教科书·物理 必修 第三册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const emfstepKernel: SimKernel = {
  id: "emf-step",
  subject: "physics",
  grade: 11,
  semester: 1,
  title: "测电源电动势和内阻",
  description: "原理与实验 | U = E − Ir（纵截距 E、斜率绝对值 r） | 一节旧干电池的电动势和内阻，怎么用一只电压表、一只电流表和一个滑动变阻器「测」出来？换一种接法，测出来的还一样吗？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
