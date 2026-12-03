/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：sulfur-step — 硫、二氧化硫、浓硫酸的性质与不同价态含硫物质的转化
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第二册 第5章 化工生产中的重要非金属元素 · 第1节 硫及其化合物（p.2）
 * 溯源引用：硫的化学性质比较活泼，能与许多金属单质及非金属单质发生化学反应
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "exp",
    "label": "实验工况",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 1,
    "affects": [
      "red",
      "phen",
      "V",
      "oxi"
    ],
    "description": "铜匠中控台滑块「实验工况」",
    "isAdvanced": false
  },
  {
    "key": "tube",
    "label": "检验管",
    "unit": "无量纲",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "red",
      "phen",
      "V",
      "oxi"
    ],
    "description": "铜匠中控台滑块「检验管」",
    "isAdvanced": false
  },
  {
    "key": "so2",
    "label": "通入 SO₂",
    "unit": "mL",
    "min": 0,
    "max": 30,
    "step": 5,
    "default": 0,
    "affects": [
      "red",
      "phen",
      "V",
      "oxi"
    ],
    "description": "铜匠中控台滑块「通入 SO₂」",
    "isAdvanced": false
  },
  {
    "key": "heat",
    "label": "加热反应管",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "red",
      "phen",
      "V",
      "oxi"
    ],
    "description": "铜匠中控台开关「加热反应管」",
    "isAdvanced": false
  },
  {
    "key": "acid",
    "label": "硫酸",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "red",
      "phen",
      "V",
      "oxi"
    ],
    "description": "铜匠中控台开关「硫酸」",
    "isAdvanced": false
  },
  {
    "key": "warm",
    "label": "加热已褪色的品红",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "red",
      "phen",
      "V",
      "oxi"
    ],
    "description": "铜匠中控台开关「加热已褪色的品红」",
    "isAdvanced": false
  },
  {
    "key": "tail",
    "label": "尾气棉团",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "red",
      "phen",
      "V",
      "oxi"
    ],
    "description": "铜匠中控台开关「尾气棉团」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "red",
    "label": "检验管的颜色残留",
    "unit": "无量纲",
    "description": "主观测量：检验管的颜色残留",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "phen",
    "label": "现象",
    "unit": "无量纲",
    "description": "测量口径：教材口径",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "V",
    "label": "通入 SO₂",
    "unit": "无量纲",
    "description": "测量口径：示意读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "oxi",
    "label": "S 价态",
    "unit": "无量纲",
    "description": "测量口径：教材口径",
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
  section: "第1节",
  sectionTitle: "硫及其化合物",
  page: 2,
  figure: undefined,
  quote: "硫的化学性质比较活泼，能与许多金属单质及非金属单质发生化学反应",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const sulfurstepKernel: SimKernel = {
  id: "sulfur-step",
  subject: "chemistry",
  grade: 10,
  semester: 2,
  title: "硫、二氧化硫、浓硫酸的性质与不同价态含硫物质的转化",
  description: "原理与现象 | 2H₂SO₄(浓) + Cu =Δ= CuSO₄ + SO₂↑ + 2H₂O · S 的价态 −2 / 0 / +4 / +6 | 同样是硫，为什么有时它是黄色固体、有时让品红褪成无色、有时又跑进铁粉里？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
