/**
 * 课件规格 · jingye-si（静夜思·意象与思乡）
 * ---------------------------------------------------------------------------
 * 教材：人教版 语文（知识库 knowledge-points/jingye-si）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const jingyeSiSpec: CourseSpec = {
  id: 'jingye-si',
  title: '静夜思·意象与思乡',
  observables: {
    connection: {
      expr: "depth*0.25",
      label: '意象关联强度',
      unit: '',
      desc: '意象之间的情感联结',
      precision: 2,
    },
    emotion: {
      expr: "focus == 3 ? 1 : focus*0.2 + depth*0.05",
      label: '思乡情感值',
      unit: '',
      desc: '意象承载的思乡程度',
      precision: 2,
    },
  },
};
