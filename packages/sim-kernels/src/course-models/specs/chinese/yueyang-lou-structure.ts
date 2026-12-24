/**
 * 课件规格 · yueyang-lou-structure（岳阳楼记·结构）
 * ---------------------------------------------------------------------------
 * 教材：人教版 语文（知识库 knowledge-points/yueyang-lou-structure）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const yueyangLouStructureSpec: CourseSpec = {
  id: 'yueyang-lou-structure',
  title: '岳阳楼记·结构',
  observables: {
    structureScore: {
      expr: "section*0.25 + 0.1",
      label: '结构完整度',
      unit: '',
      desc: '段落间的逻辑衔接',
      precision: 2,
    },
    themeValue: {
      expr: "section == 3 ? 1 : section*0.2 + lens*0.1",
      label: '主旨表达',
      unit: '',
      desc: '先忧后乐的思想高度',
      precision: 2,
    },
  },
};
