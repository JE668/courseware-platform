/**
 * 课件规格 · hongloumeng-wangxifeng（红楼梦·王熙凤人物描写）
 * ---------------------------------------------------------------------------
 * 教材：人教版 语文（知识库 knowledge-points/hongloumeng-wangxifeng）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const hongloumengWangxifengSpec: CourseSpec = {
  id: 'hongloumeng-wangxifeng',
  title: '红楼梦·王熙凤人物描写',
  observables: {
    vividness: {
      expr: "layer*0.25 + 0.1",
      label: '描写生动度',
      unit: '',
      desc: '人物鲜活的程度',
      precision: 2,
    },
    status: {
      expr: "layer == 3 ? 1 : layer*0.2 + angle*0.1",
      label: '地位显赫度',
      unit: '',
      desc: '在贾府的地位',
      precision: 2,
    },
  },
};
