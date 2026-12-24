/**
 * 课件规格 · present-perfect-tense（现在完成时）
 * ---------------------------------------------------------------------------
 * 教材：人教版 英语（知识库 knowledge-points/present-perfect-tense）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const presentPerfectTenseSpec: CourseSpec = {
  id: 'present-perfect-tense',
  title: '现在完成时',
  observables: {
    auxVerb: {
      expr: "subject == 1 ? 'has' : 'have'",
      label: '助动词形式',
      unit: '',
      desc: 'have/has',
    },
    correctness: {
      expr: "(subject == 1 && verbType == 2) ? 1 : 0.85",
      label: '结构正确度',
      unit: '',
      desc: 'have/has + 过去分词',
      precision: 2,
    },
  },
};
