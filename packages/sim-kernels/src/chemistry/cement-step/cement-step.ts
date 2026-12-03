/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：cement-step — 工业制水泥
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第二册 第5章 化工生产中的重要非金属元素 · 第3节 无机非金属材料（p.19）
 * 溯源引用：先磨、再烧、再磨
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "Tb",
    "label": "烧成带温度",
    "unit": "℃",
    "min": 1200,
    "max": 1500,
    "step": 10,
    "default": 1420,
    "affects": [
      "f"
    ],
    "description": "铜匠中控台滑块「烧成带温度」",
    "isAdvanced": false
  },
  {
    "key": "Td",
    "label": "分解炉出口温度",
    "unit": "℃",
    "min": 780,
    "max": 960,
    "step": 10,
    "default": 880,
    "affects": [
      "f",
      "d",
      "H",
      "t"
    ],
    "description": "铜匠中控台滑块「分解炉出口温度」",
    "isAdvanced": false
  },
  {
    "key": "G",
    "label": "石膏掺量",
    "unit": "%",
    "min": 0,
    "max": 8,
    "step": 0.5,
    "default": 4,
    "affects": [
      "f",
      "d",
      "H",
      "t"
    ],
    "description": "铜匠中控台滑块「石膏掺量」",
    "isAdvanced": false
  },
  {
    "key": "fine",
    "label": "生料磨细与均化",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "f",
      "d",
      "H",
      "t"
    ],
    "description": "铜匠中控台开关「生料磨细与均化」",
    "isAdvanced": false
  },
  {
    "key": "cool",
    "label": "篦冷机",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "f"
    ],
    "description": "铜匠中控台开关「篦冷机」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "f",
    "label": "熟料 f-CaO（游离氧化钙）",
    "unit": "无量纲",
    "description": "主观测量：熟料 f-CaO（游离氧化钙）",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "d",
    "label": "生料分解率",
    "unit": "无量纲",
    "description": "测量口径：达标 ≥ 85 %",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "H",
    "label": "熟料热耗",
    "unit": "无量纲",
    "description": "测量口径：≤ 3400",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "t",
    "label": "初凝时间",
    "unit": "s",
    "description": "测量口径：≥ 45 min",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 2,
  subject: "chemistry",
  chapter: "第5章",
  chapterTitle: "化工生产中的重要非金属元素",
  section: "第3节",
  sectionTitle: "无机非金属材料",
  page: 19,
  figure: undefined,
  quote: "先磨、再烧、再磨",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const cementstepKernel: SimKernel = {
  id: "cement-step",
  subject: "chemistry",
  grade: 10,
  semester: 2,
  title: "工业制水泥",
  description: "工业流程 | CaCO₃(s) ═高温═ CaO(s) + CO₂↑ | 一车石头和土，凭什么磨一磨、烧一烧、再磨一磨，就变成能撑起大坝的水泥？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
