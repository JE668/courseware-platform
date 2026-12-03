/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：river-step — 河流地貌的发育
 * 教材：人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础 第2章 地表形态的塑造 · 第3节 河流地貌的发育（p.33）
 * 溯源引用：以向下侵蚀为主
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "stage",
    "label": "演化阶段",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 1,
    "affects": [
      "v",
      "dmax",
      "ratio"
    ],
    "description": "铜匠中控台滑块「演化阶段」",
    "isAdvanced": false
  },
  {
    "key": "reach",
    "label": "观察河段",
    "unit": "无量纲",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 2,
    "affects": [
      "v",
      "dmax",
      "ratio"
    ],
    "description": "铜匠中控台滑块「观察河段」",
    "isAdvanced": false
  },
  {
    "key": "Q",
    "label": "上游来水量（示意）",
    "unit": "m³/s",
    "min": 100,
    "max": 400,
    "step": 20,
    "default": 200,
    "affects": [
      "v",
      "dmax",
      "ratio"
    ],
    "description": "铜匠中控台滑块「上游来水量（示意）」",
    "isAdvanced": false
  },
  {
    "key": "flood",
    "label": "汛期",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "v",
      "dmax"
    ],
    "description": "铜匠中控台开关「汛期」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "v",
    "label": "流速",
    "unit": "无量纲",
    "description": "主观测量：流速",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dmax",
    "label": "最大粒径",
    "unit": "mm",
    "description": "测量口径：mm · 示意",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "ratio",
    "label": "河谷宽深比",
    "unit": "无量纲",
    "description": "测量口径：谷宽÷谷深",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "geography",
  chapter: "第2章",
  chapterTitle: "地表形态的塑造",
  section: "第3节",
  sectionTitle: "河流地貌的发育",
  page: 33,
  figure: undefined,
  quote: "以向下侵蚀为主",
  edition: "人教版(2019)·普通高中教科书·地理 选择性必修 1 自然地理基础",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const riverstepKernel: SimKernel = {
  id: "river-step",
  subject: "geography",
  grade: 11,
  semester: 1,
  title: "河流地貌的发育",
  description: "原理与现象 | 河谷加深、拓宽、延长：V 形 → 槽形 | 长江镇江段的岸线为什么持续向北推移？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
