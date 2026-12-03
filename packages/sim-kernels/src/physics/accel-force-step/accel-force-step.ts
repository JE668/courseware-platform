/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：accel-force-step — 实验：探究加速度与力、质量的关系
 * 教材：人教版(2019)·普通高中教科书·物理 必修 第一册 第4章 运动和力的关系 · 第2节 实验：探究加速度与力、质量的关系（p.88）
 * 溯源引用：小车所受的拉力可认为与槽码所受的重力相等
 * 求解：课件公式规格（course-models/specs/physics/accel-force-step.ts），按教材原文公式求解
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';
import { accelForceStepSpec } from '../../course-models/specs/physics/accel-force-step';
import { buildCourseModel } from '../../course-models/model';

const paramSchema: SimParam[] = [
  {
    "key": "slots",
    "label": "槽码个数",
    "unit": "无量纲",
    "min": 0,
    "max": 5,
    "step": 1,
    "default": 4,
    "affects": [
      "a",
      "F",
      "m"
    ],
    "description": "铜匠中控台滑块「槽码个数」",
    "isAdvanced": false
  },
  {
    "key": "weights",
    "label": "车上砝码块",
    "unit": "无量纲",
    "min": 0,
    "max": 4,
    "step": 1,
    "default": 1,
    "affects": [
      "a",
      "F",
      "m"
    ],
    "description": "铜匠中控台滑块「车上砝码块」",
    "isAdvanced": false
  },
  {
    "key": "tilt",
    "label": "垫高木板",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "a",
      "F",
      "m"
    ],
    "description": "铜匠中控台开关「垫高木板」",
    "isAdvanced": false
  },
  {
    "key": "over",
    "label": "垫过头",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "a",
      "m",
      "F",
      "state"
    ],
    "description": "铜匠中控台开关「垫过头」",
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
      "a",
      "F",
      "m",
      "dx",
      "state"
    ],
    "description": "铜匠中控台开关「计时器电源」",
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
      "a",
      "F",
      "m",
      "state"
    ],
    "description": "铜匠中控台开关「真实器材」",
    "isAdvanced": false
  },
  {
    "key": "axis",
    "label": "横轴",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "a",
      "F",
      "m"
    ],
    "description": "铜匠中控台开关「横轴」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "a",
    "label": "加速度 a",
    "unit": "m/s²",
    "description": "主观测量：加速度 a；默认工况锚点 0.81",
    "precision": 3,
    "isDerived": true,
    "anchor": 0.81,
    "anchorSource": "key"
  },
  {
    "key": "F",
    "label": "拉力 F",
    "unit": "N",
    "description": "测量口径：表 3；默认工况锚点 0.29",
    "precision": 3,
    "isDerived": true,
    "anchor": 0.29,
    "anchorSource": "key"
  },
  {
    "key": "m",
    "label": "质量 m",
    "unit": "kg",
    "description": "测量口径：天平；默认工况锚点 0.36",
    "precision": 3,
    "isDerived": true,
    "anchor": 0.36,
    "anchorSource": "key"
  },
  {
    "key": "dx",
    "label": "间距差",
    "unit": "无量纲",
    "description": "测量口径：a·T²",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "state",
    "label": "状态",
    "unit": "无量纲",
    "description": "测量口径：文字",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "physics",
  chapter: "第4章",
  chapterTitle: "运动和力的关系",
  section: "第2节",
  sectionTitle: "实验：探究加速度与力、质量的关系",
  page: 88,
  figure: "图4.2-1",
  quote: "小车所受的拉力可认为与槽码所受的重力相等",
  edition: "人教版(2019)·普通高中教科书·物理 必修 第一册",
};

const model = buildCourseModel(accelForceStepSpec, paramSchema, observableSchema);

export const accelforcestepKernel: SimKernel = {
  id: "accel-force-step",
  subject: "physics",
  grade: 10,
  semester: 1,
  title: "实验：探究加速度与力、质量的关系",
  description: "原理与现象 | a = F/m（控制变量） | 不直接测力、也不直接测加速度——一张纸带加几个槽码，能不能把 a 与 F、m 的关系量出来？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
