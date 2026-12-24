/**
 * 课件规格 · kong-yi-ji-character（孔乙己·人物形象）
 * ---------------------------------------------------------------------------
 * 教材：人教版 语文（知识库 knowledge-points/kong-yi-ji-character）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const kongYiJiCharacterSpec: CourseSpec = {
  id: 'kong-yi-ji-character',
  title: '孔乙己·人物形象',
  observables: {
    complexity: {
      expr: "trait*0.25 + 0.1",
      label: '人物复杂度',
      unit: '',
      desc: '性格的多面性',
      precision: 2,
    },
    tragedy: {
      expr: "perspective == 2 ? 1 : perspective*0.3 + trait*0.05",
      label: '悲剧根源',
      unit: '',
      desc: '个人与社会因素的权重',
      precision: 2,
    },
  },
};
