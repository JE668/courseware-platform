/**
 * 课件规格 · linking-verbs（系动词与表语）
 * ---------------------------------------------------------------------------
 * 教材：人教版 英语（知识库 knowledge-points/linking-verbs）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const linkingVerbsSpec: CourseSpec = {
  id: 'linking-verbs',
  title: '系动词与表语',
  observables: {
    predicative: {
      expr: "complement == 0 ? '形容词' : (complement == 1 ? '名词' : '介词短语')",
      label: '表语特征',
      unit: '',
      desc: '说明主语状态',
    },
    correctness: {
      expr: "(verb == 0 && complement != 2) ? 1 : 0.8",
      label: '搭配正确度',
      unit: '',
      desc: '系表结构是否正确',
      precision: 2,
    },
  },
};
