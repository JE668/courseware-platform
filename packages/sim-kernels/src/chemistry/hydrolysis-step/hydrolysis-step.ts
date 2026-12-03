/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：hydrolysis-step — 盐类的水解及其应用
 * 教材：人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理 第3章 水溶液中的离子反应与平衡 · 第3节 盐类的水解（p.71）
 * 溯源引用：盐 = 中性
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "salt",
    "label": "盐的种类",
    "unit": "无量纲",
    "min": 0,
    "max": 10,
    "step": 1,
    "default": 0,
    "affects": [
      "alphaPct",
      "pH",
      "x",
      "nature"
    ],
    "description": "铜匠中控台滑块「盐的种类」",
    "isAdvanced": false
  },
  {
    "key": "c",
    "label": "盐溶液的浓度",
    "unit": "mol/L",
    "min": 0.005,
    "max": 0.5,
    "step": 0.005,
    "default": 0.1,
    "affects": [
      "pH"
    ],
    "description": "铜匠中控台滑块「盐溶液的浓度」",
    "isAdvanced": false
  },
  {
    "key": "T",
    "label": "溶液温度",
    "unit": "℃",
    "min": 25,
    "max": 100,
    "step": 5,
    "default": 25,
    "affects": [
      "alphaPct",
      "pH",
      "x",
      "nature"
    ],
    "description": "铜匠中控台滑块「溶液温度」",
    "isAdvanced": false
  },
  {
    "key": "acid",
    "label": "加入盐酸（折算浓度）",
    "unit": "mol/L",
    "min": 0,
    "max": 0.1,
    "step": 0.005,
    "default": 0,
    "affects": [
      "alphaPct",
      "pH",
      "x",
      "nature"
    ],
    "description": "铜匠中控台滑块「加入盐酸（折算浓度）」",
    "isAdvanced": false
  },
  {
    "key": "clarify",
    "label": "加入净水剂（2 mL）",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "alphaPct",
      "pH",
      "x",
      "nature"
    ],
    "description": "铜匠中控台开关「加入净水剂（2 mL）」",
    "isAdvanced": false
  },
  {
    "key": "alum",
    "label": "净水剂种类",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "alphaPct",
      "pH",
      "x",
      "nature"
    ],
    "description": "铜匠中控台开关「净水剂种类」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "alphaPct",
    "label": "水解度 α（弱离子转化的比例）",
    "unit": "无量纲",
    "description": "主观测量：水解度 α（弱离子转化的比例）",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "pH",
    "label": "pH（常温）",
    "unit": "无量纲",
    "description": "测量口径：pH 计 0.01",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "x",
    "label": "已水解离子",
    "unit": "无量纲",
    "description": "测量口径：2位有效数字",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "nature",
    "label": "溶液性质",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 11,
  semester: 1,
  subject: "chemistry",
  chapter: "第3章",
  chapterTitle: "水溶液中的离子反应与平衡",
  section: "第3节",
  sectionTitle: "盐类的水解",
  page: 71,
  figure: undefined,
  quote: "盐 = 中性",
  edition: "人教版(2019)·普通高中教科书·化学 选择性必修 1 化学反应原理",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const hydrolysisstepKernel: SimKernel = {
  id: "hydrolysis-step",
  subject: "chemistry",
  grade: 11,
  semester: 1,
  title: "盐类的水解及其应用",
  description: "原理与现象 | 弱离子 + 水的 H⁺ 或 OH⁻ ⇌ 弱电解质 · K_h = K_w / K_a | 盐电离出来的离子看上去「既不酸也不碱」，凭什么能让溶液显出酸碱性？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
