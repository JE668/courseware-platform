// 铜匠课件判断：这些 slug 有对应的单文件 HTML（public/courses/<slug>.html），
// 主控台用 iframe 直接加载它。铜匠课件的参数/交互都在它自己内部，我们生成的
// 左侧参数滑块对它无效，因此需要单独识别出来做差异化处理（如隐藏参数面板）。
import courseManifest from '../../courses-manifest.json';

const COURSE_IDS: Set<string> = new Set(courseManifest);

/** 给定课件对象，返回其 simUnitId 是否有铜匠 HTML 课件 */
export function hasTongjiangCourse(
  courseware: { simUnitId?: string | null } | null | undefined,
): boolean {
  const id = courseware?.simUnitId;
  return !!id && COURSE_IDS.has(id);
}
