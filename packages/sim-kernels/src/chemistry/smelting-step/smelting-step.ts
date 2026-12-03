/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：smelting-step — 金属冶炼：电解熔融盐 + 铝热
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第二册 第8章 化学与可持续发展 · 第1节 自然资源的开发利用（p.98）
 * 溯源引用：冶炼方法的选择依据
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "I",
    "label": "系列电流",
    "unit": "kA",
    "min": 100,
    "max": 400,
    "step": 5,
    "default": 300,
    "affects": [
      "P",
      "W",
      "U",
      "eta"
    ],
    "description": "铜匠中控台滑块「系列电流」",
    "isAdvanced": false
  },
  {
    "key": "t",
    "label": "槽温",
    "unit": "℃",
    "min": 930,
    "max": 990,
    "step": 1,
    "default": 955,
    "affects": [
      "P",
      "W",
      "U",
      "eta"
    ],
    "description": "铜匠中控台滑块「槽温」",
    "isAdvanced": false
  },
  {
    "key": "cry",
    "label": "冰晶石助熔",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "P",
      "W",
      "U",
      "eta"
    ],
    "description": "铜匠中控台开关「冰晶石助熔」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "P",
    "label": "单槽日产铝",
    "unit": "无量纲",
    "description": "主观测量：单槽日产铝",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "W",
    "label": "吨铝直流电耗",
    "unit": "无量纲",
    "description": "测量口径：线 1.31 万",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "U",
    "label": "槽电压",
    "unit": "V",
    "description": "测量口径：4.0–4.4 V",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "eta",
    "label": "电流效率",
    "unit": "kA",
    "description": "课件读数",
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
  quote: "冶炼方法的选择依据",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const smeltingstepKernel: SimKernel = {
  id: "smelting-step",
  subject: "chemistry",
  grade: 10,
  semester: 2,
  title: "金属冶炼：电解熔融盐 + 铝热",
  description: "工业流程 | 2Al₂O₃(l) --通电--> 4Al(l) + 3O₂↑ | 为什么铝只能靠电「拆」出来，而铁能被铝「换」出来？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
