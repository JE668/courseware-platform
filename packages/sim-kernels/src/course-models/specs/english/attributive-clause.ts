/**
 * 课件规格 · attributive-clause（定语从句：关系词的选择）
 * ---------------------------------------------------------------------------
 * 教材：人教版 英语（知识库 knowledge-points/attributive-clause）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const attributiveClauseSpec: CourseSpec = {
  id: 'attributive-clause',
  title: '定语从句：关系词的选择',
  observables: {
    relPronoun: {
      expr: "antecedent == 0 ? 'who/that' : (antecedent == 1 ? 'which/that' : (antecedent == 2 ? 'when/where' : 'whose'))",
      label: '关系词',
      unit: '',
      desc: 'who/which/that/whose',
      formula: '根据先行词与成分选择',
    },
    correctness: {
      expr: "role == 0 ? 1 : (role == 1 ? 0.8 : 0.65)",
      label: '从句正确度',
      unit: '',
      desc: '关系词选择是否恰当',
      precision: 2,
    },
  },
};
