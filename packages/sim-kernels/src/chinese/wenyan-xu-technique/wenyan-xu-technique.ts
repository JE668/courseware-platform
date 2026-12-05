/**
 * chinese 课件内核 — 之
 * 教材：人教版·语文 文言基础 之
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "usage",
    "label": "用法类型",
    "unit": "开关(0-3)",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "frequency",
      "gramRole"
    ],
    "description": "结构助词/代词/动词/音节",
    "isAdvanced": false
  },
  {
    "key": "corpus",
    "label": "语料范围",
    "unit": "开关(0-2)",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "frequency"
    ],
    "description": "课内/课外/综合",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "frequency",
    "label": "出现频率",
    "unit": "次/百字",
    "description": "该用法在语料中的密度",
    "precision": 2,
    "isDerived": true
  },
  {
    "key": "gramRole",
    "label": "语法角色权重",
    "unit": "无量纲",
    "description": "该用法的典型程度",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 9,
  "semester": 1,
  "subject": "chinese",
  "chapter": "文言文",
  "chapterTitle": "文言基础",
  "section": "虚词",
  "sectionTitle": "之",
  "page": 1,
  "quote": "一个\"之\"字，凭什么在文言文里当这么多词用？",
  "edition": "人教版·语文",
  "sceneType": "text-cloud"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const wenyanxutechniqueKernel: SimKernel = {
  id: "wenyan-xu-technique",
  subject: "chinese" as never,
  grade: 9 as never,
  semester: 1,
  title: "之",
  description: "一个\"之\"字，凭什么在文言文里当这么多词用？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
