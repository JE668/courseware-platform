/**
 * 单课件模型（Course Model）接口
 * ---------------------------------------------------------------------------
 * 通用近似模型 teaching-model.ts 解决「参数 → 观测量」的可解释计算；
 * 本层的每个课件模型则直接实现铜匠课件教材原文给出的公式
 * （来自铜匠 HTML 内嵌的 eq / eqCal 字段），保证：
 *   - 公式与教材口径一致（可溯源到 eq 原文）；
 *   - 标定常数来自课件原文（可溯源到 eqCal 原文）；
 *   - 观测量覆盖该课件 observables.schema.json 的全部 key。
 */

export interface CourseModelContext {
  /** 已合并默认值的参数表（键为 params.schema.json 的 key） */
  params: Record<string, number>;
  /** 上一帧状态（模型可自由读写，用于积分型模型） */
  state: Record<string, unknown>;
  /** 仿真时间（秒） */
  time: number;
  /** 时间步长（秒） */
  dt: number;
  /** 默认工况锚点（key → 数值），来自教研内容生成器 */
  anchors: Record<string, number>;
}

export interface CourseModelEvent {
  type: 'critical' | 'phase_change' | 'threshold' | 'custom';
  key: string;
  message: string;
  value: number;
  threshold?: number;
}

export interface CourseModelResult {
  observables: Record<string, number | string>;
  warnings?: string[];
  events?: CourseModelEvent[];
  state?: Record<string, unknown>;
}

export type CourseModel = (ctx: CourseModelContext) => CourseModelResult;
