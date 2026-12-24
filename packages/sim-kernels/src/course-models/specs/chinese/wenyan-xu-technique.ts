/**
 * 课件规格 · wenyan-xu-technique（文言虚词「之」的用法）
 * ---------------------------------------------------------------------------
 * 教材：人教版 语文（知识库 knowledge-points/wenyan-xu-technique）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const wenyanXuTechniqueSpec: CourseSpec = {
  id: 'wenyan-xu-technique',
  title: '文言虚词「之」的用法',
  observables: {
    frequency: {
      expr: "(usage+1)*0.3*(corpus == 2 ? 1.5 : (corpus == 1 ? 1.0 : 0.7))",
      label: '出现频率',
      unit: '次/百字',
      desc: '该用法在语料中的密度',
      precision: 2,
    },
    gramRole: {
      expr: "usage == 0 ? 1 : (usage == 1 ? 0.7 : (usage == 2 ? 0.5 : 0.4))",
      label: '语法角色权重',
      unit: '',
      desc: '该用法的典型程度',
      precision: 2,
    },
  },
};
