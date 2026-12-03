/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：iron-step — 铁及其化合物：铁的价态转化
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第一册 第3章 铁 金属材料 · 第1节 铁及其化合物（p.68）
 * 溯源引用：从物质类别和元素价态预测性质
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "tube",
    "label": "工位",
    "unit": "无量纲",
    "min": 0,
    "max": 10,
    "step": 1,
    "default": 0,
    "affects": [
      "color"
    ],
    "description": "铜匠中控台滑块「工位」",
    "isAdvanced": false
  },
  {
    "key": "t",
    "label": "敞口静置时间",
    "unit": "s",
    "min": 0,
    "max": 120,
    "step": 5,
    "default": 0,
    "affects": [
      "phi",
      "color",
      "kscn",
      "ions"
    ],
    "description": "铜匠中控台滑块「敞口静置时间」",
    "isAdvanced": false
  },
  {
    "key": "seal",
    "label": "隔绝空气（煮沸 + 长滴管 + 煤油液封）",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "phi",
      "color",
      "kscn",
      "ions"
    ],
    "description": "铜匠中控台开关「隔绝空气（煮沸 + 长滴管 + 煤油液封）」",
    "isAdvanced": false
  },
  {
    "key": "kscn",
    "label": "已滴加 KSCN 溶液",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "phi",
      "color",
      "kscn",
      "ions"
    ],
    "description": "铜匠中控台开关「已滴加 KSCN 溶液」",
    "isAdvanced": false
  },
  {
    "key": "fe",
    "label": "已加入过量铁粉",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "phi",
      "color",
      "kscn",
      "ions"
    ],
    "description": "铜匠中控台开关「已加入过量铁粉」",
    "isAdvanced": false
  },
  {
    "key": "cl2",
    "label": "已加入氯水（取上层清液后）",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "phi",
      "color",
      "kscn",
      "ions"
    ],
    "description": "铜匠中控台开关「已加入氯水（取上层清液后）」",
    "isAdvanced": false
  },
  {
    "key": "hno3",
    "label": "已加入稀硝酸（样本前处理）",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "phi",
      "color",
      "kscn",
      "ions"
    ],
    "description": "铜匠中控台开关「已加入稀硝酸（样本前处理）」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "phi",
    "label": "三价铁分数 φ(Fe³⁺)",
    "unit": "%",
    "description": "主观测量：三价铁分数 φ(Fe³⁺)",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "color",
    "label": "颜色",
    "unit": "无量纲",
    "description": "测量口径：教材色名",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "kscn",
    "label": "KSCN 检验",
    "unit": "无量纲",
    "description": "测量口径：文字读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "ions",
    "label": "铁离子浓度",
    "unit": "mm",
    "description": "测量口径：mmol/L",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "chemistry",
  chapter: "第3章",
  chapterTitle: "铁 金属材料",
  section: "第1节",
  sectionTitle: "铁及其化合物",
  page: 68,
  figure: undefined,
  quote: "从物质类别和元素价态预测性质",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const ironstepKernel: SimKernel = {
  id: "iron-step",
  subject: "chemistry",
  grade: 10,
  semester: 1,
  title: "铁及其化合物：铁的价态转化",
  description: "原理与现象 | Fe³⁺ + e⁻ ⇌ Fe²⁺ · 要变 +3 得靠氧化剂，要变 +2 得靠还原剂 | 同一个铁元素，为什么在试管里一会儿是 +2 价、一会儿是 +3 价，我们凭什么知道它是哪一个？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
