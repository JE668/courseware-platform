/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：flame-step — 焰色试验与原子光谱
 * 教材：人教版(2019)·普通高中教科书·化学 必修 第一册 第2章 海水中的重要元素——钠和氯 · 第1节 钠及其化合物（p.34）
 * 溯源引用：换一种盐就换一种颜色
 * 求解：通用近似模型（teaching-model），可由课件公式规格替换
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';

const paramSchema: SimParam[] = [
  {
    "key": "salt",
    "label": "试样",
    "unit": "无量纲",
    "min": 0,
    "max": 10,
    "step": 1,
    "default": 1,
    "affects": [
      "flame"
    ],
    "description": "铜匠中控台滑块「试样」",
    "isAdvanced": false
  },
  {
    "key": "slit",
    "label": "光谱仪狭缝宽度",
    "unit": "mm",
    "min": 0.05,
    "max": 0.5,
    "step": 0.05,
    "default": 0.3,
    "affects": [
      "lam",
      "flame",
      "e",
      "res"
    ],
    "description": "铜匠中控台滑块「光谱仪狭缝宽度」",
    "isAdvanced": false
  },
  {
    "key": "cobalt",
    "label": "蓝色钴玻璃",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "lam",
      "flame",
      "e",
      "res"
    ],
    "description": "铜匠中控台开关「蓝色钴玻璃」",
    "isAdvanced": false
  },
  {
    "key": "clean",
    "label": "铂丝已用盐酸洗净并灼烧",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 1,
    "affects": [
      "lam",
      "flame",
      "e",
      "res"
    ],
    "description": "铜匠中控台开关「铂丝已用盐酸洗净并灼烧」",
    "isAdvanced": false
  },
  {
    "key": "absorb",
    "label": "光谱仪模式",
    "unit": "开关(0/1)",
    "min": 0,
    "max": 1,
    "step": 1,
    "default": 0,
    "affects": [
      "lam",
      "flame",
      "e",
      "res"
    ],
    "description": "铜匠中控台开关「光谱仪模式」",
    "isAdvanced": false
  }
];

const observableSchema: TeachingObservable[] = [
  {
    "key": "lam",
    "label": "主谱线波长 λ",
    "unit": "nm",
    "description": "主观测量：主谱线波长 λ",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "flame",
    "label": "火焰颜色",
    "unit": "无量纲",
    "description": "测量口径：教材色名",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "e",
    "label": "光子能量 E",
    "unit": "h",
    "description": "测量口径：hc / λ",
    "precision": 3,
    "isDerived": true
  },
  {
    "key": "res",
    "label": "光谱仪分辨",
    "unit": "无量纲",
    "description": "测量口径：分度 0.6 nm",
    "precision": 3,
    "isDerived": true
  }
];

const textbookRef: TextbookRef = {
  publisher: "人教版",
  grade: 10,
  semester: 1,
  subject: "chemistry",
  chapter: "第2章",
  chapterTitle: "海水中的重要元素——钠和氯",
  section: "第1节",
  sectionTitle: "钠及其化合物",
  page: 34,
  figure: undefined,
  quote: "换一种盐就换一种颜色",
  edition: "人教版(2019)·普通高中教科书·化学 必修 第一册",
};

const model = buildTeachingModel(paramSchema, observableSchema);

export const flamestepKernel: SimKernel = {
  id: "flame-step",
  subject: "chemistry",
  grade: 10,
  semester: 1,
  title: "焰色试验与原子光谱",
  description: "原理与现象 | E = hc / λ = 1239.8 / λ(nm) eV · 焰色 = 电子跃迁放出的光 | 金属在火焰里为什么各有各的颜色，这点颜色凭什么能当成「化验报告」？",
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
