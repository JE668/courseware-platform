/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：carbon-step — 全球气候变化与国家安全
 * 教材：人教版(2019)·普通高中教科书·地理 选择性必修 3 资源、环境与国家安全 第3章 环境安全与国家安全 · 第4节 全球气候变化与国家安全（p.81）
 * 溯源引用：大气 ↔ 树叶
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "fossil",
    "label": "化石燃料与工业过程碳排放",
    "unit": "无量纲",
    "min": 0,
    "max": 20,
    "step": 0.1,
    "default": 9.4,
    "affects": [
      "dT",
      "C",
      "dF",
      "cumE",
      "margin2"
    ],
    "description": "铜匠中控台滑块「化石燃料与工业过程碳排放」",
    "isAdvanced": false
  },
  {
    "key": "land",
    "label": "土地利用变化排放",
    "unit": "无量纲",
    "min": 0,
    "max": 5,
    "step": 0.1,
    "default": 1.6,
    "affects": [
      "dT",
      "C",
      "dF",
      "cumE",
      "margin2"
    ],
    "description": "铜匠中控台滑块「土地利用变化排放」",
    "isAdvanced": false
  },
  {
    "key": "years",
    "label": "观察年数",
    "unit": "无量纲",
    "min": 1,
    "max": 100,
    "step": 1,
    "default": 50,
    "affects": [
      "dT",
      "C",
      "dF",
      "cumE",
      "margin2"
    ],
    "description": "铜匠中控台滑块「观察年数」",
    "isAdvanced": false
  },
  {
    "key": "af",
    "label": "大气留存比例",
    "unit": "无量纲",
    "min": 0.2,
    "max": 0.7,
    "step": 0.01,
    "default": 0.44,
    "affects": [
      "dT",
      "C",
      "dF",
      "cumE",
      "margin2"
    ],
    "description": "铜匠中控台滑块「大气留存比例」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "dT",
    "label": "平衡升温",
    "unit": "无量纲",
    "description": "主观测量：平衡升温",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "C",
    "label": "CO₂",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "dF",
    "label": "强迫",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "cumE",
    "label": "累积",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "margin2",
    "label": "距 2 ℃",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 12,
  semester: 1,
  subject: "geography",
  chapter: "第3章",
  chapterTitle: "环境安全与国家安全",
  section: "第4节",
  sectionTitle: "全球气候变化与国家安全",
  page: 81,
  figure: undefined,
  quote: "大气 ↔ 树叶",
  edition: "人教版(2019)·普通高中教科书·地理 选择性必修 3 资源、环境与国家安全",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const carbonstepKernel: SimKernel = {
  id: "carbon-step",
  subject: "geography",
  grade: 12,
  semester: 1,
  title: "全球气候变化与国家安全",
  description: "原理与现象 | 排放 → 浓度 → 强迫 → 平衡升温 → 2 ℃ | 马尔代夫为什么要把内阁会议开到 6 米深的海底去？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
