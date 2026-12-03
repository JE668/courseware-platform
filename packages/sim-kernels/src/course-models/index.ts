/**
 * 单课件模型层（Course Model Layer）
 * ---------------------------------------------------------------------------
 * 声明式课件公式规格（CourseSpec）+ 安全表达式求值器（expr）。
 * 每个课件一个 spec 文件，公式与教材原文一一对应；未编写 spec 的课件
 * 回退到通用近似模型 buildTeachingModel。
 */

export * from './types';
export * from './helpers';
export * from './expr';
export * from './spec';
export { buildCourseModel } from './model';
export type { CourseModelBundle, CourseModelOutput } from './model';
export * from './specs';
