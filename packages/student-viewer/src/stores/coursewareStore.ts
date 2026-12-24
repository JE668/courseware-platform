import type {
  Question,
  SimObservable,
  SimParam,
  SimUnit,
  TextbookRef,
} from '@courseware/core/types';
import { create } from 'zustand';

interface CoursewareState {
  currentUnit: SimUnit | null;
  paramValues: Record<string, number>;
  isLoading: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  loadUnit: (unitId: string) => Promise<void>;
  updateParam: (key: string, value: number) => void;
  resetParams: () => void;
  getParamSchema: () => SimParam[];
  getQuestions: () => Question[];
  getObservables: () => SimObservable[];
}

// 与 console-ui 对齐：/api 走网关代理到 teacher-api
const API_BASE = (import.meta.env?.VITE_API_BASE as string | undefined) || '/api';

// 学生端短时 JWT（由 /rooms/:id/join 签发），用于课程查询鉴权
function authHeaders(): Record<string, string> {
  const token = localStorage.getItem('courseware_token');
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return headers;
}

// teacher-api 返回的 Courseware 形状（见 prisma/schema.prisma）
interface ApiCourseware {
  id: string;
  title: string;
  description?: string | null;
  simUnitId: string;
  kernelId?: string | null;
  difficulty?: number | null;
  estimatedMinutes?: number | null;
  tags?: string[];
  learningObjectives?: string[];
  params?: SimParam[];
  observables?: SimObservable[];
  teachingScript?: SimUnit['teachingScript'];
  questions?: Question[];
  textbookRefs?: TextbookRef[];
}

// 将 API Courseware 映射为前端 SimUnit（与 SimUnit 字段对齐）
function toSimUnit(cw: ApiCourseware): SimUnit {
  const params = cw.params || [];
  const paramValues: Record<string, number> = {};
  params.forEach((p) => {
    paramValues[p.key] = p.default ?? 0;
  });
  return {
    id: cw.simUnitId || cw.id,
    subject: ((cw as any).subject || 'physics') as SimUnit['subject'],
    grade: ((cw as any).grade || 10) as SimUnit['grade'],
    semester: ((cw as any).semester || 1) as SimUnit['semester'],
    chapter: (cw as any).chapter || '',
    section: (cw as any).section || '',
    title: cw.title,
    description: cw.description || '',
    params,
    observables: cw.observables || [],
    textbookRefs: cw.textbookRefs || [],
    kernelId: cw.kernelId || '',
    threeSceneId: (cw as any).threeSceneId || cw.kernelId || '',
    difficulty: (cw.difficulty || 1) as SimUnit['difficulty'],
    estimatedMinutes: cw.estimatedMinutes || 15,
    tags: cw.tags || [],
    learningObjectives: cw.learningObjectives || [],
    teachingScript: cw.teachingScript || undefined,
    questions: cw.questions || [],
    createdAt: (cw as any).createdAt || new Date().toISOString(),
    updatedAt: (cw as any).updatedAt || new Date().toISOString(),
    version: (cw as any).version || 1,
  };
}

export const useCoursewareStore = create<CoursewareState>((set, get) => ({
  currentUnit: null,
  paramValues: {},
  isLoading: false,
  error: null,

  initialize: async () => {
    set({ isLoading: true });
    try {
      // 健康检查：确保 API 可达（不阻断渲染）
      const res = await fetch(API_BASE + '/courseware', {
        headers: authHeaders(),
      });
      if (!res.ok) {
        // 免登录学生访问 /api/courseware 可能 401，这里静默降级
        console.warn('[coursewareStore] API 未就绪:', res.status);
      }
      set({ isLoading: false });
    } catch {
      set({ error: '初始化失败', isLoading: false });
    }
  },

  loadUnit: async (unitId: string) => {
    set({ isLoading: true, error: null });
    try {
      // 优先按 simUnitId 精确查找；失败则退化为列表第一项
      const res = await fetch(API_BASE + '/courseware?simUnitId=' + encodeURIComponent(unitId), {
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const list = await res.json();
      // findAll 返回 { items, total, page, limit, totalPages } 分页形状；也可能兼容裸数组
      const arr = Array.isArray(list) ? list : Array.isArray(list?.items) ? list.items : [];
      const item =
        arr.find((c: any) => c.simUnitId === unitId || c.id === unitId) || arr[0] || null;
      if (item) {
        const unit = toSimUnit(item);
        const pv: Record<string, number> = {};
        unit.params.forEach((p) => {
          pv[p.key] = p.default ?? 0;
        });
        set({ currentUnit: unit, paramValues: pv, isLoading: false });
        return;
      }
      // 兜底：直接按 id 拉详情（列表未命中）
      const detail = await fetch(API_BASE + '/courseware/' + encodeURIComponent(unitId), {
        headers: authHeaders(),
      });
      if (detail.ok) {
        const cw = await detail.json();
        const unit = toSimUnit(cw);
        const pv: Record<string, number> = {};
        unit.params.forEach((p) => {
          pv[p.key] = p.default ?? 0;
        });
        set({ currentUnit: unit, paramValues: pv, isLoading: false });
        return;
      }
      throw new Error('未找到课件: ' + unitId);
    } catch (e) {
      set({
        error: '加载课件失败: ' + (e instanceof Error ? e.message : String(e)),
        isLoading: false,
      });
    }
  },

  updateParam: (key: string, value: number) => {
    set((state) => ({ paramValues: { ...state.paramValues, [key]: value } }));
  },

  resetParams: () => {
    const { currentUnit } = get();
    if (!currentUnit) return;
    const paramValues: Record<string, number> = {};
    currentUnit.params.forEach((p) => {
      paramValues[p.key] = p.default ?? 0;
    });
    set({ paramValues });
  },

  getParamSchema: () => {
    return get().currentUnit?.params || [];
  },

  getQuestions: () => {
    return get().currentUnit?.questions || [];
  },

  getObservables: () => {
    return get().currentUnit?.observables || [];
  },
}));
