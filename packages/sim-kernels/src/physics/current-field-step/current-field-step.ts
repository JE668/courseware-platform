/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：current-field-step — 电流的磁场
 * 教材：人教版(2019)·普通高中教科书·物理 必修 第三册 第13章 电磁感应与电磁波初步 · 第1节 磁场 磁感线（p.104）
 * 溯源引用：看不见也说不清存在
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "I",
    "label": "电流 I",
    "unit": "A",
    "min": -5,
    "max": 5,
    "step": 0.5,
    "default": 2,
    "affects": [
      "dir",
      "rel"
    ],
    "description": "铜匠中控台滑块「电流 I」",
    "isAdvanced": false
  },
  {
    "key": "r",
    "label": "探点距离 r",
    "unit": "cm",
    "min": 1.5,
    "max": 4,
    "step": 0.5,
    "default": 2,
    "affects": [
      "dir",
      "rel",
      "relEarth"
    ],
    "description": "铜匠中控台滑块「探点距离 r」",
    "isAdvanced": false
  },
  {
    "key": "z",
    "label": "轴向位置 z",
    "unit": "cm",
    "min": -10,
    "max": 10,
    "step": 0.5,
    "default": 0,
    "affects": [
      "rel"
    ],
    "description": "铜匠中控台滑块「轴向位置 z」",
    "isAdvanced": false
  },
  {
    "key": "Nt",
    "label": "线圈匝数",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "bU",
      "rel",
      "relEarth",
      "dir"
    ],
    "description": "铜匠中控台开关「线圈匝数」",
    "isAdvanced": false
  },
  {
    "key": "sec",
    "label": "铁屑",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "dir",
      "rel",
      "relEarth"
    ],
    "description": "铜匠中控台开关「铁屑」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "bU",
    "label": "磁感应强度 B",
    "unit": "无量纲",
    "description": "主观测量：磁感应强度 B",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "rel",
    "label": "相对参考",
    "unit": "无量纲",
    "description": "测量口径：B / 参考",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "relEarth",
    "label": "相对地磁场",
    "unit": "无量纲",
    "description": "测量口径：÷ 50 μT",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dir",
    "label": "磁场方向",
    "unit": "无量纲",
    "description": "测量口径：俯视看",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "physics",
  chapter: "第13章",
  chapterTitle: "电磁感应与电磁波初步",
  section: "第1节",
  sectionTitle: "磁场 磁感线",
  page: 104,
  figure: undefined,
  quote: "看不见也说不清存在",
  edition: "人教版(2019)·普通高中教科书·物理 必修 第三册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const currentfieldstepKernel: SimKernel = {
  id: "current-field-step",
  subject: "physics",
  grade: 11,
  semester: 1,
  title: "电流的磁场",
  description: "原理与现象 | B̂ = Î × r̂ · 环与螺线管 B̂ = n̂ | 磁场看不见摸不着，怎么把它画出来、又怎么判断它的方向？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
