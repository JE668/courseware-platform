/**
 * chinese 课件内核 — 人物分析
 * 教材：人教版·语文 鲁迅小说 人物分析
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "trait",
    "label": "聚焦性格",
    "unit": "开关(0-3)",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "complexity",
      "tragedy"
    ],
    "description": "迂腐/善良/虚荣/可怜",
    "isAdvanced": false
  },
  {
    "key": "perspective",
    "label": "分析层面",
    "unit": "开关(0-2)",
    "min": 0,
    "max": 2,
    "step": 1,
    "default": 0,
    "affects": [
      "tragedy"
    ],
    "description": "个人/社会/时代",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "complexity",
    "label": "人物复杂度",
    "unit": "无量纲",
    "description": "性格的多面性",
    "precision": 2,
    "isDerived": true
  },
  {
    "key": "tragedy",
    "label": "悲剧根源",
    "unit": "无量纲",
    "description": "个人与社会因素的权重",
    "precision": 2,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 9,
  "semester": 2,
  "subject": "chinese",
  "chapter": "现代小说",
  "chapterTitle": "鲁迅小说",
  "section": "孔乙己",
  "sectionTitle": "人物分析",
  "page": 1,
  "quote": "孔乙己的悲剧，是他一个人的错，还是那个社会的病？",
  "edition": "人教版·语文",
  "sceneType": "concept-map"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const kongyijicharacterKernel: SimKernel = {
  id: "kong-yi-ji-character",
  subject: "chinese" as never,
  grade: 9 as never,
  semester: 2,
  title: "人物分析",
  description: "孔乙己的悲剧，是他一个人的错，还是那个社会的病？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
