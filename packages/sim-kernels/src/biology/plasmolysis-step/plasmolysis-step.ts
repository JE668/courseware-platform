/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：plasmolysis-step — 植物细胞的吸水和失水
 * 教材：人教版(2019)·普通高中教科书·生物学 必修 1 分子与细胞 第4章 细胞的物质输入和输出 · 第1节 被动运输（p.62）
 * 溯源引用：半透膜两侧存在浓度差时，水分子从水的相对含量高的一侧向相对含量低的一侧渗透，这就是渗透作用。
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "C",
    "label": "外界溶液浓度",
    "unit": "g/mL",
    "min": 0,
    "max": 0.4,
    "step": 0.01,
    "default": 0,
    "affects": [
      "n",
      "vol",
      "state",
      "flow"
    ],
    "description": "铜匠中控台滑块「外界溶液浓度」",
    "isAdvanced": false
  },
  {
    "key": "gly",
    "label": "溶质",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "n",
      "vol",
      "state",
      "flow"
    ],
    "description": "铜匠中控台开关「溶质」",
    "isAdvanced": false
  },
  {
    "key": "dead",
    "label": "细胞",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "n",
      "vol",
      "state",
      "flow"
    ],
    "description": "铜匠中控台开关「细胞」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "n",
    "label": "发生质壁分离的细胞（共 24 个）",
    "unit": "无量纲",
    "description": "主观测量：发生质壁分离的细胞（共 24 个）",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "vol",
    "label": "主角体积",
    "unit": "L",
    "description": "测量口径：示意",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "state",
    "label": "主角细胞",
    "unit": "无量纲",
    "description": "测量口径：图 4-3",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "flow",
    "label": "水净流向",
    "unit": "无量纲",
    "description": "测量口径：渗透",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "biology",
  chapter: "第4章",
  chapterTitle: "细胞的物质输入和输出",
  section: "第1节",
  sectionTitle: "被动运输",
  page: 62,
  figure: undefined,
  quote: "半透膜两侧存在浓度差时，水分子从水的相对含量高的一侧向相对含量低的一侧渗透，这就是渗透作用。",
  edition: "人教版(2019)·普通高中教科书·生物学 必修 1 分子与细胞",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const plasmolysisstepKernel: SimKernel = {
  id: "plasmolysis-step",
  subject: "biology",
  grade: 10,
  semester: 1,
  title: "植物细胞的吸水和失水",
  description: "原理与现象 | 外界浓度 > 细胞液 → 失水；外界浓度 < 细胞液 → 吸水 | 菜叶泡在清水里会变硬挺，撒了盐会出水——植物细胞怎样吸水和失水？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
