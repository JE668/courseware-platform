/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：self-induction-step — 自感与涡流
 * 教材：人教版(2019)·普通高中教科书·物理 选择性必修 第二册 第2章 电磁感应 · 第4节 互感和自感（p.40）
 * 溯源引用：电源 → R₁ → 并联点 →（支路① 线圈 L + A₁ ｜ 支路② R + A₂）→ 回电源
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "R1",
    "label": "电阻 R₁",
    "unit": "Ω",
    "min": 0,
    "max": 10,
    "step": 0.5,
    "default": 3,
    "affects": [
      "iL",
      "iBulb",
      "bright"
    ],
    "description": "铜匠中控台滑块「电阻 R₁」",
    "isAdvanced": false
  },
  {
    "key": "U",
    "label": "电压",
    "unit": "V",
    "min": 3,
    "max": 12,
    "step": 0.5,
    "default": 6,
    "affects": [
      "bright"
    ],
    "description": "铜匠中控台滑块「电压」",
    "isAdvanced": false
  },
  {
    "key": "R",
    "label": "电阻 R",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "bright",
      "iL",
      "iBulb"
    ],
    "description": "铜匠中控台开关「电阻 R」",
    "isAdvanced": false
  },
  {
    "key": "coil",
    "label": "线圈",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "bright",
      "iL",
      "iBulb"
    ],
    "description": "铜匠中控台开关「线圈」",
    "isAdvanced": false
  },
  {
    "key": "damp",
    "label": "铝管",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "iL",
      "iBulb",
      "bright"
    ],
    "description": "铜匠中控台开关「铝管」",
    "isAdvanced": false
  },
  {
    "key": "closed",
    "label": "开关",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "bright",
      "iL",
      "iBulb"
    ],
    "description": "铜匠中控台开关「开关」",
    "isAdvanced": false
  },
  {
    "key": "fig3",
    "label": "接法",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "bright"
    ],
    "description": "铜匠中控台开关「接法」",
    "isAdvanced": false
  },
  {
    "key": "probe",
    "label": "传感器",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "bright"
    ],
    "description": "铜匠中控台开关「传感器」",
    "isAdvanced": false
  },
  {
    "key": "slow",
    "label": "慢放",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "iL",
      "bright",
      "iBulb"
    ],
    "description": "铜匠中控台开关「慢放」",
    "isAdvanced": false
  },
  {
    "key": "real",
    "label": "器材",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "bright"
    ],
    "description": "铜匠中控台开关「器材」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "iL",
    "label": "线圈电流",
    "unit": "A",
    "description": "主观测量：线圈电流",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "iBulb",
    "label": "灯泡电流",
    "unit": "A",
    "description": "测量口径：A · 断开为负",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "bright",
    "label": "亮度比",
    "unit": "无量纲",
    "description": "测量口径：倍 · 瞬时",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 12,
  semester: 1,
  subject: "physics",
  chapter: "第2章",
  chapterTitle: "电磁感应",
  section: "第4节",
  sectionTitle: "互感和自感",
  page: 40,
  figure: "图2.4-1",
  quote: "电源 → R₁ → 并联点 →（支路① 线圈 L + A₁ ｜ 支路② R + A₂）→ 回电源",
  edition: "人教版(2019)·普通高中教科书·物理 选择性必修 第二册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const selfinductionstepKernel: SimKernel = {
  id: "self-induction-step",
  subject: "physics",
  grade: 12,
  semester: 1,
  title: "自感与涡流",
  description: "原理与实验 | E = L·ΔI/Δt　·　ρ = I_L0 / I_灯0 | 线圈里只是多绕了几圈铜线，为什么两只灯泡亮得不一样？开关已经断开了，灯泡凭什么还能再亮一下？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
