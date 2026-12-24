/**
 * 课件规格 · if-clause-conditionals（if 条件句与虚拟语气）
 * ---------------------------------------------------------------------------
 * 教材：人教版 英语（知识库 knowledge-points/if-clause-conditionals）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const ifClauseConditionalsSpec: CourseSpec = {
  id: 'if-clause-conditionals',
  title: 'if 条件句与虚拟语气',
  observables: {
    verbForm: {
      expr: "conditionalType == 0 ? '一般现在' : (conditionalType == 1 ? '一般过去' : 'would + have + done')",
      label: '动词形式',
      unit: '',
      desc: '对应类型的谓语形式',
    },
    correctness: {
      expr: "clause == 0 ? 1 : 0.9",
      label: '使用正确度',
      unit: '',
      desc: '主从句时态搭配',
      precision: 2,
    },
  },
};
