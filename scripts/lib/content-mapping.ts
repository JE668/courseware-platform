/**
 * 把铜匠课件的原始教研结构映射到 courseware-platform 的数据契约。
 *
 * 目标契约（与 packages/core/src/types + packages/core/src/zod 对齐）：
 *   params.schema.json      -> SimParam[]
 *   observables.schema.json -> SimObservable[]
 *   textbook-ref.json       -> TextbookRef & 扩展字段
 *   questions.json          -> Question[]
 *   teaching-script.json    -> TeachingScript
 */

import type { TongjiangData, TjStep, TjQuizItem, TjSlider, TjSwitch, TjSub } from './tongjiang-extract';

export type Subject = 'physics' | 'chemistry' | 'biology' | 'geography';
export type Grade = 10 | 11 | 12;
export type Semester = 1 | 2;

export interface SimParam {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  default: number;
  affects: string[];
  description?: string;
  isAdvanced?: boolean;
}

export interface SimObservable {
  key: string;
  label: string;
  unit: string;
  description: string;
  formula?: string;
  precision?: number;
  isDerived?: boolean;
}

export interface TextbookRefOut {
  publisher: '人教版';
  grade: Grade;
  semester: Semester;
  subject: Subject;
  chapter: string;
  chapterTitle: string;
  section: string;
  sectionTitle: string;
  page: number;
  figure?: string;
  quote: string;
  edition?: string;
  formulas?: string[];
  experiments?: string[];
  commonMistakes?: string[];
  examPoints?: string[];
  quotes?: string[];
}

export interface QuestionOut {
  id: string;
  type: 'single' | 'multiple' | 'numeric' | 'text' | 'drawing';
  stem: string;
  options: Array<{ key: string; content: string }>;
  correctAnswer: unknown;
  explanation: string;
  difficulty: number;
  tags: string[];
  timeLimit?: number;
}

export interface TeachingScriptStepOut {
  index: number;
  title: string;
  description: string;
  content: string;
  params: Record<string, number>;
  targetParams: Record<string, number>;
  annotations: unknown[];
  questions: string[];
  narration?: string;
  duration?: number;
  tags: string[];
  equation?: string;
  equationCalibration?: string;
  teachingPoints?: string[];
  examFocus?: string;
  textbookRef?: string;
  action?: string;
  expectation?: string;
  unitIndex?: number;
  layers?: string[];
  highlight?: string;
  chain?: number | number[] | string;
}

export interface TeachingScriptOut {
  simUnitId: string;
  version: number;
  steps: TeachingScriptStepOut[];
  totalEstimatedMinutes: number;
  createdAt: string;
  updatedAt: string;
  title?: string;
  mainline?: string;
  units?: unknown[];
  notes?: string;
}

// ==========================================================================
// 单位推断
// ==========================================================================

const UNIT_TOKENS = [
  'mol/L', 'mol·L⁻¹', 'kJ/mol', 'J/mol', 'm/s²', 'm·s⁻¹', 'm·s⁻²', 'N·m', 'W·h', 'kJ', 'MJ',
  'mL', 'mm', 'cm', 'km', 'μm', 'nm', 'kg', 'mg', 'mol', 'kPa', 'MPa', 'Pa', 'GHz', 'MHz', 'kHz', 'Hz',
  'Ω', 'μF', 'mF', 'pF', 'nF', 'μL', 'μm²', 'μs', 'ns', 'ms', '℃', 'Φ', 'S·m⁻¹', 'kJ·mol⁻¹',
  'm', 'g', 's', 'h', 'A', 'V', 'W', 'J', 'N', 'K', 'L', 'C', 'T', 'M', '%', '°', '个', '次', '倍', 'dB',
];

/** 从一段文本里找出一个单位符号（取最长匹配）。 */
export function inferUnit(...texts: Array<string | undefined>): string {
  const joined = texts.filter(Boolean).join(' ');
  let best = '';
  for (const u of UNIT_TOKENS) {
    if (joined.includes(u) && u.length > best.length) best = u;
  }
  return best || '1';
}

// ==========================================================================
// locate 解析
// ==========================================================================

export interface LocateInfo {
  book: string;
  chapter: string;
  chapterTitle: string;
  section: string;
  sectionTitle: string;
  page: number;
  figures: string[];
}

const CN_NUM: Record<string, number> = {
  一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10,
};

export function cnToNumber(s: string): number {
  if (/^\d+$/.test(s)) return Number(s);
  if (s.length === 1) return CN_NUM[s] ?? 0;
  if (s.startsWith('十')) return 10 + (CN_NUM[s[1]] ?? 0);
  if (s.endsWith('十')) return (CN_NUM[s[0]] ?? 0) * 10;
  if (s.includes('十')) {
    const [a, b] = s.split('十');
    return (CN_NUM[a] ?? 0) * 10 + (CN_NUM[b] ?? 0);
  }
  return 0;
}

/** 从 locate 文本抽出册次 / 章 / 节 / 页码。 */
export function parseLocate(locate: string | undefined): LocateInfo {
  const text = locate || '';
  const bookMatch = text.match(/(选择性必修\s*[123一二三]|必修第[一二三]册|必修\s*[12一二])/);
  let book = bookMatch ? bookMatch[1].replace(/\s+/g, '') : '';
  if (/^选择性必修[123]$/.test(book)) book = `选择性必修第${book.slice(-1)}册`;
  if (book === '必修1' || book === '必修一') book = '必修第一册';
  if (book === '必修2' || book === '必修二') book = '必修第二册';

  const chapMatch = text.match(/第([一二三四五六七八九十\d]+)章/);
  const chapter = chapMatch ? `第${chapMatch[1]}章` : '';

  const secMatch = text.match(/第\s*([0-9一二三四五六七八九十]+)\s*节/);
  const section = secMatch ? `第${secMatch[1]}节` : '';

  const quoted = [...text.matchAll(/「([^」]+)」/g)].map((m) => m[1]);

  const pageMatch = text.match(/p\.?\s*(\d+)/i);
  const page = pageMatch ? Number(pageMatch[1]) : 0;

  const figures = [...new Set([...text.matchAll(/图\s*([0-9]+[.\-][0-9]+(?:\-[0-9]+)?)/g)].map((m) => `图${m[1]}`))];

  return { book, chapter, chapterTitle: '', section, sectionTitle: quoted[0] || '', page, figures };
}

// ==========================================================================
// 册次 → 年级/学期
// ==========================================================================

/** 人教版(2019)各科册次与年级学期的对应表（见 README 的说明）。 */
export const BOOK_TERM: Record<Subject, Record<string, { grade: Grade; semester: Semester }>> = {
  physics: {
    必修第一册: { grade: 10, semester: 1 },
    必修第二册: { grade: 10, semester: 2 },
    必修第三册: { grade: 11, semester: 1 },
    选择性必修第一册: { grade: 11, semester: 2 },
    选择性必修第二册: { grade: 12, semester: 1 },
    选择性必修第三册: { grade: 12, semester: 2 },
  },
  chemistry: {
    必修第一册: { grade: 10, semester: 1 },
    必修第二册: { grade: 10, semester: 2 },
    选择性必修第一册: { grade: 11, semester: 1 },
    选择性必修第二册: { grade: 11, semester: 2 },
  },
  biology: {
    必修第一册: { grade: 10, semester: 1 },
    选择性必修第一册: { grade: 11, semester: 1 },
    选择性必修第二册: { grade: 11, semester: 2 },
    选择性必修第三册: { grade: 12, semester: 1 },
  },
  geography: {
    必修第一册: { grade: 10, semester: 1 },
    必修第二册: { grade: 10, semester: 2 },
    选择性必修第一册: { grade: 11, semester: 1 },
    选择性必修第二册: { grade: 11, semester: 2 },
    选择性必修第三册: { grade: 12, semester: 1 },
  },
};

export function termOf(subject: Subject, book: string): { grade: Grade; semester: Semester } {
  const table = BOOK_TERM[subject] || {};
  return table[book] || { grade: 10, semester: 1 };
}

// ==========================================================================
// 教材原文引用抽取
// ==========================================================================

/** 抽取引号内的教材原文（最贴近「零容错」的原文证据）。 */
export function extractQuotes(steps: TjStep[]): string[] {
  const out: string[] = [];
  for (const s of steps) {
    for (const field of [s.concl, s.expect?.text, s.exam, s.points?.join(' ')]) {
      if (!field) continue;
      for (const m of field.matchAll(/[「『]([^」』]{6,})[」』]/g)) {
        out.push(m[1].trim());
      }
    }
  }
  return [...new Set(out)];
}

/** 抽取插图编号，如「图4.2-1（p.88）」→「图4.2-1」。 */
export function extractFigures(steps: TjStep[]): string[] {
  const out: string[] = [];
  for (const s of steps) {
    if (!s.ref) continue;
    for (const m of s.ref.matchAll(/图\s*([0-9]+[.\-][0-9]+(?:\-[0-9]+)?)/g)) out.push(`图${m[1]}`);
  }
  return [...new Set(out)];
}

/** 把 steps.points 里带有警示语气的句子挑出来作为「常见误区」。 */
export function extractMistakes(steps: TjStep[]): string[] {
  const markers = ['误区', '易错', '错在', '不能省', '不等于', '混淆', '陷阱', '注意', '不要', '不是'];
  const out: string[] = [];
  for (const s of steps) {
    for (const p of s.points || []) {
      if (markers.some((m) => p.includes(m))) out.push(p.trim());
    }
  }
  return [...new Set(out)].slice(0, 8);
}

export function extractExamPoints(steps: TjStep[]): string[] {
  const out = steps.map((s) => s.exam).filter((x): x is string => !!x && x.length > 0);
  return [...new Set(out)].slice(0, 10);
}

export function extractFormulas(steps: TjStep[], topTotal?: string): string[] {
  const out: string[] = [];
  if (topTotal) out.push(topTotal);
  for (const s of steps) if (s.eq) out.push(s.eq);
  return [...new Set(out)];
}

export function extractExperiments(steps: TjStep[], metaType?: string): string[] {
  const out: string[] = [];
  for (const s of steps) {
    if (s.eqCal && /实验|工艺|课件设定/.test(s.eqCal)) out.push(s.eqCal);
  }
  if (metaType) out.push(`课件类型：${metaType}`);
  return [...new Set(out)].slice(0, 8);
}
