/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：centripetal-step — 探究向心力大小与半径、角速度、质量的关系
 * 教材：人教版(2019)·普通高中教科书·物理 必修 第二册 第6章 圆周运动 · 第2节 向心力（p.27）
 * 溯源引用：根据标尺上露出的红白相间等分标记，可以粗略计算出两个球所受向心力的比值
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "rpm",
    "label": "手柄转速",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "kR"
    ],
    "description": "铜匠中控台开关「手柄转速」",
    "isAdvanced": false
  },
  {
    "key": "gear",
    "label": "变速塔轮",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "kR"
    ],
    "description": "铜匠中控台开关「变速塔轮」",
    "isAdvanced": false
  },
  {
    "key": "rL",
    "label": "长槽半径",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "kR",
      "qL",
      "qR",
      "wL"
    ],
    "description": "铜匠中控台开关「长槽半径」",
    "isAdvanced": false
  },
  {
    "key": "ballL",
    "label": "左球",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "kR"
    ],
    "description": "铜匠中控台开关「左球」",
    "isAdvanced": false
  },
  {
    "key": "ballR",
    "label": "右球",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "kR"
    ],
    "description": "铜匠中控台开关「右球」",
    "isAdvanced": false
  },
  {
    "key": "belt",
    "label": "皮带",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "kR"
    ],
    "description": "铜匠中控台开关「皮带」",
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
      "kR"
    ],
    "description": "铜匠中控台开关「器材」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "kR",
    "label": "格数比",
    "unit": "无量纲",
    "description": "主观测量：格数比",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "qL",
    "label": "左标尺格数",
    "unit": "无量纲",
    "description": "测量口径：格",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "qR",
    "label": "右标尺格数",
    "unit": "无量纲",
    "description": "测量口径：格",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "wL",
    "label": "左球角速度",
    "unit": "m/s",
    "description": "测量口径：rad/s",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 2,
  subject: "physics",
  chapter: "第6章",
  chapterTitle: "圆周运动",
  section: "第2节",
  sectionTitle: "向心力",
  page: 27,
  figure: "图6.2-4",
  quote: "根据标尺上露出的红白相间等分标记，可以粗略计算出两个球所受向心力的比值",
  edition: "人教版(2019)·普通高中教科书·物理 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const centripetalstepKernel: SimKernel = {
  id: "centripetal-step",
  subject: "physics",
  grade: 10,
  semester: 2,
  title: "探究向心力大小与半径、角速度、质量的关系",
  description: "原理与现象 | Fn = mω²r（控制变量） | 这台手摇的演示器只给你两个标尺上的格数——能不能用它把 F 与 m、r、ω 的定量关系量出来？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
