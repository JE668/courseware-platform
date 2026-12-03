/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：brownian-step — 布朗运动与扩散
 * 教材：人教版(2019)·普通高中教科书·物理 选择性必修 第三册 第1章 分子动理论 · 第1节 分子动理论的基本内容（p.2）
 * 溯源引用：分子自己在动
 * 求解：课件公式规格（course-models/specs/physics/brownian-step.ts），按教材原文公式求解
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';
import { brownianStepSpec } from '../../course-models/specs/physics/brownian-step';
import { buildCourseModel } from '../../course-models/model';

const paramSchema: SimParam[] = [
  {
    "key": "T",
    "label": "温度",
    "unit": "K",
    "min": 273,
    "max": 373,
    "step": 10,
    "default": 293,
    "affects": [
      "inkW"
    ],
    "description": "铜匠中控台滑块「温度」",
    "isAdvanced": false
  },
  {
    "key": "r",
    "label": "微粒半径",
    "unit": "μm",
    "min": 0.1,
    "max": 2,
    "step": 0.1,
    "default": 0.5,
    "affects": [
      "path",
      "net"
    ],
    "description": "铜匠中控台滑块「微粒半径」",
    "isAdvanced": false
  },
  {
    "key": "n",
    "label": "记录次数",
    "unit": "次",
    "min": 4,
    "max": 20,
    "step": 2,
    "default": 10,
    "affects": [
      "msd_um2",
      "net",
      "path",
      "inkW"
    ],
    "description": "铜匠中控台滑块「记录次数」",
    "isAdvanced": false
  },
  {
    "key": "inkT",
    "label": "观察时长",
    "unit": "s",
    "min": 300,
    "max": 3600,
    "step": 300,
    "default": 1800,
    "affects": [
      "msd_um2",
      "net",
      "path",
      "inkW"
    ],
    "description": "铜匠中控台滑块「观察时长」",
    "isAdvanced": false
  },
  {
    "key": "seed",
    "label": "哪颗微粒",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "msd_um2",
      "net",
      "path",
      "inkW"
    ],
    "description": "铜匠中控台开关「哪颗微粒」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "msd_um2",
    "label": "均方位移（统计平均）",
    "unit": "m",
    "description": "主观测量：均方位移（统计平均）",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "net",
    "label": "净位移",
    "unit": "μm",
    "description": "测量口径：μm 单次",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "path",
    "label": "路程 L",
    "unit": "μm",
    "description": "测量口径：μm 总长",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "inkW",
    "label": "扩散宽度",
    "unit": "mm",
    "description": "测量口径：mm 剖面；默认工况锚点 20",
    "precision": 3,
    "isDerived": true,
    "anchor": 20,
    "anchorSource": "label-text"
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 12,
  semester: 2,
  subject: "physics",
  chapter: "第1章",
  chapterTitle: "分子动理论",
  section: "第1节",
  sectionTitle: "分子动理论的基本内容",
  page: 2,
  figure: "图1.1-4",
  quote: "分子自己在动",
  edition: "人教版(2019)·普通高中教科书·物理 选择性必修 第三册",
};

const model = buildCourseModel(brownianStepSpec, paramSchema, observableSchema);

export const brownianstepKernel: SimKernel = {
  id: "brownian-step",
  subject: "physics",
  grade: 12,
  semester: 2,
  title: "布朗运动与扩散",
  description: "原理与现象 | ⟨r²⟩ = 4Dt（二维投影 · 拓展） | 看不见的分子，凭什么说它在乱动？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
