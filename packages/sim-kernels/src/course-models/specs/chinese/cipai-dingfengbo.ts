/**
 * 课件规格 · cipai-dingfengbo（定风波·苏轼：词中旷达）
 * ---------------------------------------------------------------------------
 * 教材：人教版 语文（知识库 knowledge-points/cipai-dingfengbo）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const cipaiDingfengboSpec: CourseSpec = {
  id: 'cipai-dingfengbo',
  title: '定风波·苏轼：词中旷达',
  observables: {
    mood: {
      expr: "stage * intensity",
      label: '情绪值',
      unit: '',
      desc: '从狼狈到从容',
      precision: 2,
    },
    broadminded: {
      expr: "stage == 3 ? 1 : stage*0.3 + intensity*0.2",
      label: '旷达度',
      unit: '',
      desc: '超然物外的程度',
      precision: 2,
    },
  },
};
