/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：bromine-step — 海水提溴：空气吹出法
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第二册 第8章 化学与可持续发展 · 第1节 自然资源的开发利用（p.98）
 * 溯源引用：氧化—吹出—吸收
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "pH",
    "label": "酸化 pH",
    "unit": "无量纲",
    "min": 2,
    "max": 7,
    "step": 0.1,
    "default": 3.5,
    "affects": [
      "blow"
    ],
    "description": "铜匠中控台滑块「酸化 pH」",
    "isAdvanced": false
  },
  {
    "key": "nr",
    "label": "通氯比",
    "unit": "无量纲",
    "min": 0.4,
    "max": 2,
    "step": 0.05,
    "default": 1.1,
    "affects": [
      "blow"
    ],
    "description": "铜匠中控台滑块「通氯比」",
    "isAdvanced": false
  },
  {
    "key": "Tair",
    "label": "吹出温度",
    "unit": "℃",
    "min": 30,
    "max": 100,
    "step": 5,
    "default": 80,
    "affects": [
      "rec",
      "blow",
      "E",
      "P"
    ],
    "description": "铜匠中控台滑块「吹出温度」",
    "isAdvanced": false
  },
  {
    "key": "qair",
    "label": "气水比",
    "unit": "无量纲",
    "min": 50,
    "max": 600,
    "step": 10,
    "default": 300,
    "affects": [
      "blow"
    ],
    "description": "铜匠中控台滑块「气水比」",
    "isAdvanced": false
  },
  {
    "key": "absorb",
    "label": "SO₂ 吸收",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "rec",
      "blow",
      "E",
      "P"
    ],
    "description": "铜匠中控台开关「SO₂ 吸收」",
    "isAdvanced": false
  },
  {
    "key": "still",
    "label": "二次氯化 + 蒸馏",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "rec",
      "blow",
      "E",
      "P"
    ],
    "description": "铜匠中控台开关「二次氯化 + 蒸馏」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "rec",
    "label": "溴回收率",
    "unit": "%",
    "description": "主观测量：溴回收率",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "blow",
    "label": "吹出率",
    "unit": "%",
    "description": "测量口径：%",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "E",
    "label": "富集倍数",
    "unit": "无量纲",
    "description": "测量口径：倍",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "P",
    "label": "液溴纯度",
    "unit": "%",
    "description": "测量口径：% 示意",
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
  quote: "氧化—吹出—吸收",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const brominestepKernel: SimKernel = {
  id: "bromine-step",
  subject: "chemistry",
  grade: 10,
  semester: 2,
  title: "海水提溴：空气吹出法",
  description: "工业流程 | 2Br⁻ + Cl₂ = Br₂ + 2Cl⁻ | 海水里的溴只有 65 mg/L，怎么把它变成一瓶液溴？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
