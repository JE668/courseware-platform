export interface Param { key: string; label: string; unit: string; min: number; max: number; step: number; default: number; desc: string; }
export interface Obs { [k: string]: unknown; label?: string; unit?: string; }
export interface Question { type?: string; stem: string; options?: { key: string; content: string }[]; correctAnswer?: string; explanation?: string; difficulty?: number; [k: string]: unknown; }
export interface Step { step: number; title: string; description: string; targetParams?: Record<string, number>; duration?: number; narration?: string; }
export interface Course {
  id: string;
  simUnitId: string;
  subject: string;
  grade?: number;
  semester?: number;
  chapter?: string;
  section?: string;
  title: string;
  quote?: string;
  page?: number;
  edition?: string;
  sceneType?: string | null;
  formulas?: string[];
  experiments?: string[];
  mistakes?: string[];
  examPoints?: string[];
  hasTongjiang: boolean;
  tongjiangHtml?: string | null;
  params: Param[];
  observables: Obs[];
  questions: Question[];
  teachingScript: Step[];
}
export interface Resource {
  id: string;
  subject: string;
  type: string;
  title: string;
  url: string;
  alive: boolean;
  thumb?: string | null;
  chapter?: string;
  section?: string;
  book?: string;
}
export interface ChapterGroup { name: string; courses: Course[]; resources: Resource[]; }
export interface SubjectGroup { label: string; courseCount: number; chapters: ChapterGroup[]; buckets: Record<string, Resource[]>; }
export interface Unified { generatedAt?: string; subjects: SubjectGroup[]; }