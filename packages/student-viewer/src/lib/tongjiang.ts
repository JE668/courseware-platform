// 铜匠课件判断：这些 slug 有对应的单文件 HTML（public/courses/<slug>.html），
// 学生端与主控台一致，用 iframe 直接加载它。铜匠课件自身的参数/交互在它内部，
// 左侧参数滑块对它无效，因此需要单独识别出来（如隐藏参数面板）。
import courseManifest from '../../courses-manifest.json';

const COURSE_IDS: Set<string> = new Set(courseManifest);

/**
 * 课件对象上可能是 simUnitId（teacher-api Courseware 形状）或 id（SimUnit 形状），
 * 学生端 toSimUnit 会保留两者，这里都接受。
 */
export function hasTongjiangCourse(
  courseware: { simUnitId?: string | null; id?: string | null } | null | undefined
): boolean {
  const id = courseware?.simUnitId || courseware?.id;
  return !!id && COURSE_IDS.has(id);
}

/** 返回铜匠课件 iframe 的 src */
export function tongjiangSrc(simUnitId: string): string {
  return '/courses/' + simUnitId + '.html';
}
