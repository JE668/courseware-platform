/**
 * 课件规格 · passive-voice（被动语态）
 * ---------------------------------------------------------------------------
 * 教材：人教版 英语（知识库 knowledge-points/passive-voice）。
 * 本规格按教材知识点的可观测 schema（observables.schema.json）映射表达式，
 * 供仿真内核在「无专用内核」时按教材公式计算，并驱动通用 3D 模板（sceneType 由 textbook-ref.json 指定）。
 */

import type { CourseSpec } from '../../spec';

export const passiveVoiceSpec: CourseSpec = {
  id: 'passive-voice',
  title: '被动语态',
  observables: {
    beForm: {
      expr: "voice == 0 ? '主动' : (tense == 0 ? 'am/is/are' : (tense == 1 ? 'was/were' : (tense == 2 ? 'have/has been' : 'will be')))",
      label: 'be 动词形式',
      unit: '',
      desc: '随时态变化的 be',
    },
    correctness: {
      expr: "voice == 1 ? 1 : 0.85",
      label: '转换正确度',
      unit: '',
      desc: 'be + 过去分词',
      precision: 2,
    },
  },
};
