/**
 * 课件规格 · word-formation-prefix（构词法：前缀）
 * ---------------------------------------------------------------------------
 * 教材：人教版 英语（知识库 knowledge-points/word-formation-prefix）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const wordFormationPrefixSpec: CourseSpec = {
  id: 'word-formation-prefix',
  title: '构词法：前缀',
  observables: {
    coverage: {
      expr: "(prefix == 0 ? 25 : (prefix == 1 ? 18 : (prefix == 2 ? 15 : 12)))*(root == 2 ? 1.2 : 1.0)",
      label: '词汇覆盖率',
      unit: '%',
      desc: '掌握该前缀可推断的词量',
      precision: 2,
    },
    meaningFlip: {
      expr: "prefix == 0 ? 1 : (prefix == 1 ? 0 : (prefix == 2 ? 0.5 : 0.3))",
      label: '意义反转度',
      unit: '',
      desc: '是否改变词义极性',
      precision: 2,
    },
  },
};
