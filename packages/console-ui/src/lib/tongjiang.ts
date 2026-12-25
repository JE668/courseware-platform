// 铜匠课件判断：这些 slug 有对应的单文件 HTML（public/courses/<slug>.html），
// 主控台用 iframe 直接加载它。铜匠课件的参数/交互都在它自己内部，我们生成的
// 左侧参数滑块对它无效，因此需要单独识别出来做差异化处理（如隐藏参数面板）。
import courseManifest from '../../courses-manifest.json';

const COURSE_IDS: Set<string> = new Set(courseManifest);

/** 给定课件对象，返回其 simUnitId 是否有铜匠 HTML 课件 */
export function hasTongjiangCourse(
  courseware: { simUnitId?: string | null } | null | undefined
): boolean {
  const id = courseware?.simUnitId;
  return !!id && COURSE_IDS.has(id);
}

// 一键筛选类型定义：
// - 铜匠：simUnitId 命中铜匠 HTML 清单（55 门 3D 交互课件）
// - 飞书：tags/description 含「飞书/feishu」标记（飞书资源 1686 条映射进教材目录）
// - 微课堂/互动课件/视频/PPT：按 tags+description 关键词匹配
export type CourseTypeFilter =
  | { id: 'all'; label: '全部' }
  | { id: 'tongjiang'; label: '铜匠' }
  | { id: 'feishu'; label: '飞书' }
  | { id: 'weike'; label: '微课堂' }
  | { id: 'hudong'; label: '互动课件' }
  | { id: 'video'; label: '视频' }
  | { id: 'ppt'; label: 'PPT' };

export const COURSE_TYPE_FILTERS: CourseTypeFilter[] = [
  { id: 'all', label: '全部' },
  { id: 'tongjiang', label: '铜匠' },
  { id: 'feishu', label: '飞书' },
  { id: 'weike', label: '微课堂' },
  { id: 'hudong', label: '互动课件' },
  { id: 'video', label: '视频' },
  { id: 'ppt', label: 'PPT' },
];

// 课件（SimUnit）匹配某类型筛选；未标记的课件在任何非「全部」筛选下都不显示
export function coursewareMatchesType(
  cw:
    { simUnitId?: string | null; tags?: string[]; description?: string | null } | null | undefined,
  filter: CourseTypeFilter['id']
): boolean {
  if (!cw) return false;
  if (filter === 'all') return true;
  if (filter === 'tongjiang') return hasTongjiangCourse(cw);
  const marker = ((cw.tags || []).join(' ') + ' ' + (cw.description || '')).toLowerCase();
  switch (filter) {
    case 'feishu':
      return marker.includes('飞书') || marker.includes('feishu');
    case 'weike':
      return marker.includes('微课堂') || marker.includes('weike');
    case 'hudong':
      return marker.includes('互动课件') || marker.includes('hudong');
    case 'video':
      return marker.includes('视频') || marker.includes('实验视频') || marker.includes('科普视频');
    case 'ppt':
      return marker.includes('ppt');
    default:
      return true;
  }
}
