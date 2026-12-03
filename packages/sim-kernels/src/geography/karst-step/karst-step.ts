/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：karst-step — 喀斯特地貌的形成与识别
 * 教材：人教版(2019)·普通高中教科书·地理 必修 第一册 第4章 地貌 · 第1节 常见地貌类型（p.66）
 * 溯源引用：流水搬运堆积
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "stage",
    "label": "演化阶段",
    "unit": "无量纲",
    "min": 0,
    "max": 5,
    "step": 1,
    "default": 0,
    "affects": [
      "relief",
      "denud",
      "tStage",
      "cave"
    ],
    "description": "铜匠中控台滑块「演化阶段」",
    "isAdvanced": false
  },
  {
    "key": "rain",
    "label": "年降水量",
    "unit": "无量纲",
    "min": 600,
    "max": 2400,
    "step": 100,
    "default": 1400,
    "affects": [
      "relief",
      "denud",
      "tStage",
      "cave"
    ],
    "description": "铜匠中控台滑块「年降水量」",
    "isAdvanced": false
  },
  {
    "key": "temp",
    "label": "年均温",
    "unit": "无量纲",
    "min": 5,
    "max": 25,
    "step": 1,
    "default": 18,
    "affects": [
      "relief",
      "denud",
      "tStage",
      "cave"
    ],
    "description": "铜匠中控台滑块「年均温」",
    "isAdvanced": false
  },
  {
    "key": "caveH",
    "label": "溶洞高度",
    "unit": "无量纲",
    "min": 2,
    "max": 20,
    "step": 1,
    "default": 12,
    "affects": [
      "relief",
      "denud",
      "tStage",
      "cave"
    ],
    "description": "铜匠中控台滑块「溶洞高度」",
    "isAdvanced": false
  },
  {
    "key": "years",
    "label": "洞内堆积时间",
    "unit": "无量纲",
    "min": 0,
    "max": 400,
    "step": 1,
    "default": 0,
    "affects": [
      "relief",
      "denud",
      "tStage",
      "cave"
    ],
    "description": "铜匠中控台滑块「洞内堆积时间」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "relief",
    "label": "地表起伏度",
    "unit": "无量纲",
    "description": "主观测量：地表起伏度",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "denud",
    "label": "累积溶蚀深度",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "tStage",
    "label": "本阶段用时",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "cave",
    "label": "洞内堆积",
    "unit": "无量纲",
    "description": "课件读数",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "geography",
  chapter: "第4章",
  chapterTitle: "地貌",
  section: "第1节",
  sectionTitle: "常见地貌类型",
  page: 66,
  figure: "图4.2",
  quote: "流水搬运堆积",
  edition: "人教版(2019)·普通高中教科书·地理 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const karststepKernel: SimKernel = {
  id: "karst-step",
  subject: "geography",
  grade: 10,
  semester: 1,
  title: "喀斯特地貌的形成与识别",
  description: "原理与现象 | 可溶岩 + 水 → 溶沟 → 洼地 → 峰丛峰林 → 孤峰残丘 · 地下溶洞 | 徐霞客写的「峭峰离立，分行竞颖」——这些像从地里长出来的尖峰，是怎么一块岩层变出来的？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
