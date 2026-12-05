/**
 * chinese 课件内核 — 王熙凤出场
 * 教材：人教版·语文 明清小说 王熙凤出场
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "layer",
    "label": "描写层次",
    "unit": "开关(0-3)",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "vividness",
      "status"
    ],
    "description": "声音/外貌/语言/地位",
    "isAdvanced": false
  },
  {
    "key": "angle",
    "label": "赏析角度",
    "unit": "开关(0-2)",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "status"
    ],
    "description": "写作手法/人物性格/社会地位",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "vividness",
    "label": "描写生动度",
    "unit": "无量纲",
    "description": "人物鲜活的程度",
    "precision": 2,
    "isDerived": true
  },
  {
    "key": "status",
    "label": "地位显赫度",
    "unit": "无量纲",
    "description": "在贾府的地位",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 10,
  "semester": 2,
  "subject": "chinese",
  "chapter": "古代小说",
  "chapterTitle": "明清小说",
  "section": "林黛玉进贾府",
  "sectionTitle": "王熙凤出场",
  "page": 1,
  "quote": "未见其人先闻其声——这段出场描写为什么是经典？",
  "edition": "人教版·语文",
  "sceneType": "structure-tree"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const hongloumengwangxifengKernel: SimKernel = {
  id: "hongloumeng-wangxifeng",
  subject: "chinese" as never,
  grade: 10 as never,
  semester: 2,
  title: "王熙凤出场",
  description: "未见其人先闻其声——这段出场描写为什么是经典？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
