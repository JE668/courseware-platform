/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：rate-step — 化学反应速率的影响因素
 * 教材：人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理 第2章 化学反应速率与化学平衡 · 第1节 化学反应速率（p.24）
 * 溯源引用：出现浑浊的时间
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "V_thio",
    "label": "Na₂S₂O₃ 溶液体积",
    "unit": "mL",
    "min": 1,
    "max": 2,
    "step": 0.1,
    "default": 1,
    "affects": [
      "t",
      "tCtrl",
      "tH2",
      "vcat"
    ],
    "description": "铜匠中控台滑块「Na₂S₂O₃ 溶液体积」",
    "isAdvanced": false
  },
  {
    "key": "T_bath",
    "label": "水浴温度",
    "unit": "℃",
    "min": 10,
    "max": 65,
    "step": 1,
    "default": 25,
    "affects": [
      "t",
      "tCtrl",
      "tH2",
      "vcat"
    ],
    "description": "铜匠中控台滑块「水浴温度」",
    "isAdvanced": false
  },
  {
    "key": "c_acid",
    "label": "硫酸浓度（锌粒实验）",
    "unit": "mol/L",
    "min": 1,
    "max": 4,
    "step": 0.5,
    "default": 1,
    "affects": [
      "t",
      "tCtrl",
      "tH2",
      "vcat"
    ],
    "description": "铜匠中控台滑块「硫酸浓度（锌粒实验）」",
    "isAdvanced": false
  },
  {
    "key": "mno2",
    "label": "MnO₂ 粉末",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "t",
      "tCtrl",
      "tH2",
      "vcat"
    ],
    "description": "铜匠中控台开关「MnO₂ 粉末」",
    "isAdvanced": false
  },
  {
    "key": "dilute",
    "label": "稀释管补加蒸馏水",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "t",
      "tCtrl",
      "tH2",
      "vcat"
    ],
    "description": "铜匠中控台开关「稀释管补加蒸馏水」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "t",
    "label": "实验管出现浑浊的时间",
    "unit": "s",
    "description": "主观测量：实验管出现浑浊的时间",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "tCtrl",
    "label": "对照浑浊时间",
    "unit": "s",
    "description": "测量口径：课件设定",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "tH2",
    "label": "收集 H₂ 用时",
    "unit": "无量纲",
    "description": "测量口径：课件设定",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "vcat",
    "label": "催化剂气泡",
    "unit": "无量纲",
    "description": "测量口径：示意倍数",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "chemistry",
  chapter: "第2章",
  chapterTitle: "化学反应速率与化学平衡",
  section: "第1节",
  sectionTitle: "化学反应速率",
  page: 24,
  figure: undefined,
  quote: "出现浑浊的时间",
  edition: "人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const ratestepKernel: SimKernel = {
  id: "rate-step",
  subject: "chemistry",
  grade: 11,
  semester: 1,
  title: "化学反应速率的影响因素",
  description: "原理与现象 | v = Δc/Δt · 浓度↑ / 温度↑ / 加催化剂 → 速率↑（时间↓） | 同样两个反应，为什么有的几秒就完、有的等半天？快慢到底由什么决定？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
