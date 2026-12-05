/**
 * math 课件内核 — 欧拉公式
 * 教材：人教版·数学 立体几何初步 欧拉公式
 * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "faces",
    "label": "面数 F",
    "unit": "个",
    "min": 4,
    "max": 20,
    "step": 1,
    "default": 6,
    "affects": [
      "vertices",
      "edges",
      "eulerChar"
    ],
    "description": "多面体的面",
    "isAdvanced": false
  },
  {
    "key": "shape",
    "label": "多面体类型",
    "unit": "开关(0-3)",
    "min": 0,
    "max": 3,
    "step": 1,
    "default": 0,
    "affects": [
      "vertices",
      "edges",
      "eulerChar"
    ],
    "description": "0四/1六/2八/3十二面体",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "vertices",
    "label": "顶点数 V",
    "unit": "个",
    "description": "顶点数量",
    "precision": 0,
    "isDerived": true
  },
  {
    "key": "edges",
    "label": "棱数 E",
    "unit": "条",
    "description": "棱的数量",
    "precision": 0,
    "isDerived": true
  },
  {
    "key": "eulerChar",
    "label": "欧拉示性数 V-E+F",
    "unit": "无量纲",
    "description": "恒等于 2（凸多面体）",
    "precision": 0,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  "publisher": "人教版",
  "grade": 9,
  "semester": 2,
  "subject": "math",
  "chapter": "立体几何",
  "chapterTitle": "立体几何初步",
  "section": "多面体",
  "sectionTitle": "欧拉公式",
  "page": 1,
  "quote": "顶点数 V、棱数 E、面数 F 之间藏着什么不变的关系？",
  "edition": "人教版·数学",
  "sceneType": "solid-geometry"
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const solideulerformulaKernel: SimKernel = {
  id: "solid-euler-formula",
  subject: "math" as never,
  grade: 9 as never,
  semester: 2,
  title: "欧拉公式",
  description: "顶点数 V、棱数 E、面数 F 之间藏着什么不变的关系？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
