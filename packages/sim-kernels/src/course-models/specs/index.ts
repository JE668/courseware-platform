/**
 * 课件规格注册表（由 scripts/gen-course-spec-registry.ts 自动生成，请勿手工编辑）
 */

import type { CourseSpec } from '../spec';

import { accelForceStepSpec } from './physics/accel-force-step';
import { brownianStepSpec } from './physics/brownian-step';
import { capacitorStepSpec } from './physics/capacitor-step';

/** slug → 课件公式规格 */
export const COURSE_SPECS: Record<string, CourseSpec> = {
  'accel-force-step': accelForceStepSpec,
  'brownian-step': brownianStepSpec,
  'capacitor-step': capacitorStepSpec,
};

/** 按 slug 取课件规格；未实现的课件返回 undefined，由内核回退到通用近似模型。 */
export function getCourseSpec(slug: string): CourseSpec | undefined {
  return COURSE_SPECS[slug];
}

export const COURSE_SPEC_COUNT = 3;