/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：photoelectric-step — 光电效应
 * 教材：人教版(2019)·普通高中教科书·物理 选择性必修 第三册 第4章 原子结构和波粒二象性 · 第2节 光电效应（p.71）
 * 溯源引用：立即 / 几乎是瞬时发生的
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "Umag",
    "label": "电压 U",
    "unit": "V",
    "min": 0,
    "max": 6,
    "step": 0.01,
    "default": 0,
    "affects": [
      "U",
      "Uc"
    ],
    "description": "铜匠中控台滑块「电压 U」",
    "isAdvanced": false
  },
  {
    "key": "metal",
    "label": "阴极金属",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "I",
      "U",
      "Uc",
      "Isat"
    ],
    "description": "铜匠中控台开关「阴极金属」",
    "isAdvanced": false
  },
  {
    "key": "lambda",
    "label": "λ",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "I",
      "U",
      "Uc",
      "Isat"
    ],
    "description": "铜匠中控台开关「λ」",
    "isAdvanced": false
  },
  {
    "key": "P",
    "label": "光强",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "I",
      "U",
      "Uc"
    ],
    "description": "铜匠中控台开关「光强」",
    "isAdvanced": false
  },
  {
    "key": "pol",
    "label": "极性",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "I",
      "U",
      "Uc",
      "Isat"
    ],
    "description": "铜匠中控台开关「极性」",
    "isAdvanced": false
  },
  {
    "key": "light",
    "label": "遮光板",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "I",
      "U",
      "Uc"
    ],
    "description": "铜匠中控台开关「遮光板」",
    "isAdvanced": false
  },
  {
    "key": "real",
    "label": "器材",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "I",
      "U",
      "Uc"
    ],
    "description": "铜匠中控台开关「器材」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "I",
    "label": "光电流 I",
    "unit": "A",
    "description": "主观测量：光电流 I；默认工况锚点 0.294",
    "precision": 3,
    "isDerived": true,
    "anchor": 0.294,
    "anchorSource": "key"
  },
  {
    "key": "U",
    "label": "电压 U",
    "unit": "V",
    "description": "测量口径：V · 电压表；默认工况锚点 0",
    "precision": 3,
    "isDerived": true,
    "anchor": 0,
    "anchorSource": "key"
  },
  {
    "key": "Uc",
    "label": "遏止 Uc",
    "unit": "V",
    "description": "测量口径：V · 停零点",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "Isat",
    "label": "饱和 Isat",
    "unit": "无量纲",
    "description": "测量口径：μA · 满格",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 12,
  semester: 2,
  subject: "physics",
  chapter: "第4章",
  chapterTitle: "原子结构和波粒二象性",
  section: "第2节",
  sectionTitle: "光电效应",
  page: 71,
  figure: undefined,
  quote: "立即 / 几乎是瞬时发生的",
  edition: "人教版(2019)·普通高中教科书·物理 选择性必修 第三册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const photoelectricstepKernel: SimKernel = {
  id: "photoelectric-step",
  subject: "physics",
  grade: 12,
  semester: 2,
  title: "光电效应",
  description: "原理与实验 | E_k = hν − W₀　·　U_c = (h/e)ν − W₀/e | 同一束光，为什么换成另一种金属就一个电子都打不出来？光电子的能量到底由光的什么决定？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
