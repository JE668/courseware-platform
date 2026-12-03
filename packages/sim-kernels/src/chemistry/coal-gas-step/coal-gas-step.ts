/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：coal-gas-step — 煤的综合利用：以煤的气化为主线
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第二册 第8章 化学与可持续发展 · 第1节 自然资源的开发利用（p.98）
 * 溯源引用：氧煤比能不能越大越好
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "ox",
    "label": "氧煤比 O₂/C",
    "unit": "无量纲",
    "min": 0.16,
    "max": 0.4,
    "step": 0.01,
    "default": 0.26,
    "affects": [
      "eff",
      "hcr",
      "xc",
      "ppm"
    ],
    "description": "铜匠中控台滑块「氧煤比 O₂/C」",
    "isAdvanced": false
  },
  {
    "key": "st",
    "label": "蒸汽煤比 H₂O/C",
    "unit": "无量纲",
    "min": 0.2,
    "max": 1,
    "step": 0.02,
    "default": 0.55,
    "affects": [
      "eff",
      "hcr",
      "xc",
      "ppm"
    ],
    "description": "铜匠中控台滑块「蒸汽煤比 H₂O/C」",
    "isAdvanced": false
  },
  {
    "key": "Tsh",
    "label": "变换炉出口温度",
    "unit": "℃",
    "min": 200,
    "max": 450,
    "step": 5,
    "default": 320,
    "affects": [
      "eff",
      "hcr",
      "xc",
      "ppm"
    ],
    "description": "铜匠中控台滑块「变换炉出口温度」",
    "isAdvanced": false
  },
  {
    "key": "desulf",
    "label": "低温甲醇洗脱硫",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "eff",
      "hcr",
      "xc",
      "ppm"
    ],
    "description": "铜匠中控台开关「低温甲醇洗脱硫」",
    "isAdvanced": false
  },
  {
    "key": "nh3",
    "label": "产品气去向",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "eff",
      "hcr",
      "xc",
      "ppm"
    ],
    "description": "铜匠中控台开关「产品气去向」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "eff",
    "label": "有效气含量",
    "unit": "%",
    "description": "主观测量：有效气含量",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "hcr",
    "label": "H₂/CO",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "xc",
    "label": "碳转化率",
    "unit": "无量纲",
    "description": "测量口径：入炉碳",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "ppm",
    "label": "总硫",
    "unit": "无量纲",
    "description": "测量口径：≤ 1 ppm",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 2,
  subject: "chemistry",
  chapter: "第8章",
  chapterTitle: "化学与可持续发展",
  section: "第1节",
  sectionTitle: "自然资源的开发利用",
  page: 98,
  figure: undefined,
  quote: "氧煤比能不能越大越好",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const coalgasstepKernel: SimKernel = {
  id: "coal-gas-step",
  subject: "chemistry",
  grade: 10,
  semester: 2,
  title: "煤的综合利用：以煤的气化为主线",
  description: "工业流程 | C(s) + H₂O(g) → CO(g) + H₂(g)　ΔH = +131.3 kJ·mol⁻¹ | 煤只能烧吗？怎么把煤变成能造化肥、造甲醇的气？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
