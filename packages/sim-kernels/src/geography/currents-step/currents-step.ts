/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：currents-step — 世界洋流的分布规律与影响
 * 教材：人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础 第4章 水的运动 · 第2节 洋流（p.68）
 * 溯源引用：常年比较稳定地沿着一定方向作大规模的流动
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "cur",
    "label": "洋流",
    "unit": "无量纲",
    "min": 0,
    "max": 24,
    "step": 1,
    "default": 1,
    "affects": [
      "spin",
      "T"
    ],
    "description": "铜匠中控台滑块「洋流」",
    "isAdvanced": false
  },
  {
    "key": "month",
    "label": "月份",
    "unit": "无量纲",
    "min": 1,
    "max": 12,
    "step": 1,
    "default": 1,
    "affects": [
      "T",
      "spin",
      "dT",
      "tz"
    ],
    "description": "铜匠中控台滑块「月份」",
    "isAdvanced": false
  },
  {
    "key": "depth",
    "label": "观察深度",
    "unit": "m",
    "min": 0,
    "max": 4000,
    "step": 100,
    "default": 0,
    "affects": [
      "T",
      "spin",
      "dT",
      "tz"
    ],
    "description": "铜匠中控台滑块「观察深度」",
    "isAdvanced": false
  },
  {
    "key": "offshore",
    "label": "离岸风（上升流）",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "T",
      "spin",
      "dT",
      "tz"
    ],
    "description": "铜匠中控台开关「离岸风（上升流）」",
    "isAdvanced": false
  },
  {
    "key": "confluence",
    "label": "寒暖流交汇",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "T",
      "spin",
      "dT",
      "tz"
    ],
    "description": "铜匠中控台开关「寒暖流交汇」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "T",
    "label": "表层水温（推算）",
    "unit": "无量纲",
    "description": "主观测量：表层水温（推算）",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "spin",
    "label": "环流方向",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dT",
    "label": "ΔT 温差",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "tz",
    "label": "深度水温",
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
  chapter: "第4章",
  chapterTitle: "水的运动",
  section: "第2节",
  sectionTitle: "洋流",
  page: 68,
  figure: "图4.11",
  quote: "常年比较稳定地沿着一定方向作大规模的流动",
  edition: "人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const currentsstepKernel: SimKernel = {
  id: "currents-step",
  subject: "geography",
  grade: 11,
  semester: 1,
  title: "世界洋流的分布规律与影响",
  description: "原理与现象 | 盛行风 → 洋流 → 大洋环流（北顺南逆） | 数万只玩具鸭散落海面，为什么会漂到世界各地的海岸？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
