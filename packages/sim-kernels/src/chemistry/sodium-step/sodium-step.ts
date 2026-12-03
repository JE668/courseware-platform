/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：sodium-step — 金属钠的性质（含钠着火扑救）
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第一册 第2章 海水中的重要元素——钠和氯 · 第1节 钠及其化合物（p.34）
 * 溯源引用：银白色金属光泽（刚切开）
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "exp",
    "label": "当前站位",
    "unit": "无量纲",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "ne",
      "phenW",
      "vh2",
      "ph"
    ],
    "description": "铜匠中控台滑块「当前站位」",
    "isAdvanced": false
  },
  {
    "key": "t",
    "label": "在空气中放置的时间",
    "unit": "s",
    "min": 0,
    "max": 300,
    "step": 5,
    "default": 0,
    "affects": [
      "ne",
      "phenW",
      "vh2",
      "ph"
    ],
    "description": "铜匠中控台滑块「在空气中放置的时间」",
    "isAdvanced": false
  },
  {
    "key": "way",
    "label": "灭火方式",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "ne",
      "phenW",
      "vh2",
      "ph"
    ],
    "description": "铜匠中控台滑块「灭火方式」",
    "isAdvanced": false
  },
  {
    "key": "m",
    "label": "钠块质量（绿豆大 = 0.20 g）",
    "unit": "g",
    "min": 0.1,
    "max": 2,
    "step": 0.05,
    "default": 0.2,
    "affects": [
      "phenW",
      "vh2"
    ],
    "description": "铜匠中控台滑块「钠块质量（绿豆大 = 0.20 g）」",
    "isAdvanced": false
  },
  {
    "key": "oil",
    "label": "保存在煤油中",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "ne",
      "phenW",
      "vh2",
      "ph"
    ],
    "description": "铜匠中控台开关「保存在煤油中」",
    "isAdvanced": false
  },
  {
    "key": "heat",
    "label": "加热（酒精灯外焰）",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "ne",
      "phenW",
      "vh2",
      "ph"
    ],
    "description": "铜匠中控台开关「加热（酒精灯外焰）」",
    "isAdvanced": false
  },
  {
    "key": "phen",
    "label": "已滴加酚酞溶液",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "ne",
      "phenW",
      "vh2",
      "ph"
    ],
    "description": "铜匠中控台开关「已滴加酚酞溶液」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "ne",
    "label": "已转移电子 n(e⁻)",
    "unit": "mol",
    "description": "主观测量：已转移电子 n(e⁻)",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "phenW",
    "label": "现象",
    "unit": "无量纲",
    "description": "测量口径：教材 p.36",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "vh2",
    "label": "放出 H₂",
    "unit": "无量纲",
    "description": "测量口径：标准状况",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "ph",
    "label": "溶液的 pH",
    "unit": "无量纲",
    "description": "测量口径：课件设定",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "chemistry",
  chapter: "第2章",
  chapterTitle: "海水中的重要元素——钠和氯",
  section: "第1节",
  sectionTitle: "钠及其化合物",
  page: 34,
  figure: undefined,
  quote: "银白色金属光泽（刚切开）",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const sodiumstepKernel: SimKernel = {
  id: "sodium-step",
  subject: "chemistry",
  grade: 10,
  semester: 1,
  title: "金属钠的性质（含钠着火扑救）",
  description: "原理与现象 | Na − e⁻ → Na⁺ · 每个钠原子都只失 1 个电子，所以它见氧就变、见水更凶、着火只能盖干砂 | 一块银白色的小金属，为什么必须泡在煤油里，着火时连水都不能浇？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
