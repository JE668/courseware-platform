/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：capacitor-step — 观察电容器的充放电
 * 教材：人教版(2019)·普通高中教科书·物理 必修 第三册 第10章 静电场中的能量 · 第4节 电容器的电容（p.38）
 * 溯源引用：电源 → 开关 1 → 上极板 → 下极板 → 回电源
 * 求解：课件公式规格（course-models/specs/physics/capacitor-step.ts），按教材原文公式求解
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';
import { capacitorStepSpec } from '../../course-models/specs/physics/capacitor-step';
import { buildCourseModel } from '../../course-models/model';

const paramSchema: SimParam[] = [
  {
    "key": "U",
    "label": "电源电压 U",
    "unit": "V",
    "min": 4,
    "max": 12,
    "step": 0.5,
    "default": 8,
    "affects": [
      "uC",
      "q",
      "c"
    ],
    "description": "铜匠中控台滑块「电源电压 U」",
    "isAdvanced": false
  },
  {
    "key": "R",
    "label": "放电电阻 R",
    "unit": "kΩ",
    "min": 0.47,
    "max": 4.7,
    "step": 0.01,
    "default": 3.3,
    "affects": [
      "uC",
      "c",
      "q"
    ],
    "description": "铜匠中控台滑块「放电电阻 R」",
    "isAdvanced": false
  },
  {
    "key": "C",
    "label": "电容 C（铭牌）",
    "unit": "μF",
    "min": 220,
    "max": 2200,
    "step": 10,
    "default": 470,
    "affects": [
      "uC",
      "c",
      "q"
    ],
    "description": "铜匠中控台滑块「电容 C（铭牌）」",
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
      "iShown",
      "uC",
      "q",
      "c"
    ],
    "description": "铜匠中控台开关「总开关」",
    "isAdvanced": false
  },
  {
    "key": "side",
    "label": "双掷开关拨向",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "iShown",
      "uC",
      "q",
      "c"
    ],
    "description": "铜匠中控台开关「双掷开关拨向」",
    "isAdvanced": false
  },
  {
    "key": "fig1",
    "label": "接法（教材图）",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "iShown",
      "uC",
      "q",
      "c"
    ],
    "description": "铜匠中控台开关「接法（教材图）」",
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
      "uC",
      "c",
      "q"
    ],
    "description": "铜匠中控台开关「器材」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "iShown",
    "label": "电流 i",
    "unit": "A",
    "description": "主观测量：电流 i",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "uC",
    "label": "u_C",
    "unit": "V",
    "description": "测量口径：V · 电压表；默认工况锚点 0",
    "precision": 3,
    "isDerived": true,
    "anchor": 0,
    "anchorSource": "label"
  },
  {
    "key": "q",
    "label": "电荷量 q",
    "unit": "mC",
    "description": "测量口径：mC · 面积；默认工况锚点 3.73",
    "precision": 3,
    "isDerived": true,
    "anchor": 3.73,
    "anchorSource": "key"
  },
  {
    "key": "c",
    "label": "电容 C",
    "unit": "μF",
    "description": "测量口径：μF·q/u_C",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "physics",
  chapter: "第10章",
  chapterTitle: "静电场中的能量",
  section: "第4节",
  sectionTitle: "电容器的电容",
  page: 38,
  figure: undefined,
  quote: "电源 → 开关 1 → 上极板 → 下极板 → 回电源",
  edition: "人教版(2019)·普通高中教科书·物理 必修 第三册",
};

const model = buildCourseModel(capacitorStepSpec, paramSchema, observableSchema);

export const capacitorstepKernel: SimKernel = {
  id: "capacitor-step",
  subject: "physics",
  grade: 11,
  semester: 1,
  title: "观察电容器的充放电",
  description: "原理与实验 | C = q / u_C　·　i = dq/dt | 电容器里到底存了什么？能不能只用一个数把它的「肚量」量出来？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
