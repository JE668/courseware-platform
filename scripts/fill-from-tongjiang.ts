/**
 * 从铜匠实验室的 54 个单 HTML 课件中提取真实教研内容，落盘到
 * packages/teaching-content/knowledge-points/<slug>/ 与 packages/sim-kernels/src/<subject>/<slug>/。
 *
 * 产物（每个知识点）：
 *   params.schema.json      SimParam[]      —— 来自铜匠 sliders / switches
 *   observables.schema.json SimObservable[] —— 来自铜匠 main / subs
 *   textbook-ref.json       TextbookRef     —— 章/节/页码来自人教社官方电子教材目录，引用原文来自课件 steps
 *   questions.json          Question[]      —— 来自铜匠 quiz.list
 *   teaching-script.json    TeachingScript  —— 来自铜匠 steps
 *
 * 用法：
 *   npx tsx scripts/fill-from-tongjiang.ts [--src <铜匠HTML目录>] [--out <content目录>] [--dry]
 */

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { parseTongjiangFile, type TongjiangData } from './lib/tongjiang-extract';
import { LOCATOR_BY_SLUG, type CoursewareLocator } from './lib/pep-locator';
import { PEP_BOOKS, findChapter, findSection, type PepBook } from './lib/pep-textbook-catalog';
import { extractQuotes, extractFigures, extractMistakes, extractExamPoints, extractFormulas, extractExperiments } from './lib/content-mapping';

const ROOT = path.resolve(__dirname, '..');
import { inferQuantity, defaultUnit, calUnit } from '../packages/sim-kernels/src/quantity';

function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf('--' + name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const SRC_DIR = arg('src', path.resolve(ROOT, '..', 'tongjiang-html'));
const OUT_DIR = arg('out', path.join(ROOT, 'packages/teaching-content/knowledge-points'));
const DRY = process.argv.includes('--dry');

/** 确定性 UUID（同一 slug + 序号永远得到同一个 id，保证 git diff 稳定） */
function deterministicUuid(seed: string): string {
  const h = createHash('sha1').update(seed).digest('hex');
  const b = h.slice(0, 32).split('').map((c) => parseInt(c, 16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const s = b.map((x) => x.toString(16).padStart(2, '0')).join('');
  return [s.slice(0, 8), s.slice(8, 12), s.slice(12, 16), s.slice(16, 20), s.slice(20, 32)].join('-');
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** 铜匠 slider 的 min/max 偶尔缺失，给出安全的兜底区间 */
function safeRange(min: number | undefined, max: number | undefined, def: number | undefined, step: number | undefined) {
  let lo = typeof min === 'number' && Number.isFinite(min) ? min : 0;
  let hi = typeof max === 'number' && Number.isFinite(max) ? max : lo + 10;
  if (hi <= lo) hi = lo + 10;
  const st = typeof step === 'number' && Number.isFinite(step) && step > 0 ? step : (hi - lo) / 100;
  const dv = typeof def === 'number' && Number.isFinite(def) ? def : (lo + hi) / 2;
  return { lo, hi, st, dv: clamp(dv, lo, hi) };
}

interface BuiltParam {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  default: number;
  affects: string[];
  description: string;
  isAdvanced: boolean;
}

interface BuiltObservable {
  key: string;
  label: string;
  unit: string;
  description: string;
  precision: number;
  isDerived: boolean;
  /** 默认工况锚点值（来自课件原文，如「F = 0.29 N、a = 0.81 m/s²」） */
  anchor?: number;
  anchorSource?: string;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 从课件教学步骤的原文中提取「默认工况」锚点值。
 * 例：accel-force-step 的 expect 文本「默认工况：F = 0.29 N、m = 0.360 kg、a = 0.81 m/s²」
 *     → F=0.29、m=0.360、a=0.81
 * 锚点值用于让近似模型在默认参数下与课件/教材一致。
 */
function extractAnchors(d: TongjiangData, observables: BuiltObservable[]): void {
  const steps = (d.steps || []).filter(Boolean);
  const expectBlob = steps.map((s) => s.expect?.text || '').join(' ');
  const allBlob = steps.map((s) => [s.tag, s.q, s.expect?.text, s.concl, s.ref].filter(Boolean).join(' ')).join(' ');

  for (const obs of observables) {
    const candidates: Array<{ re: RegExp; source: string }> = [];
    if (obs.label) {
      candidates.push({ re: new RegExp(escapeRegExp(obs.label) + '\\s*(?:=|为|是|：|:)\\s*(-?[0-9]+(?:\\.[0-9]+)?)'), source: 'label' });
    }
    if (/^[A-Za-z][A-Za-z0-9]{0,2}$/.test(obs.key)) {
      candidates.push({ re: new RegExp('(?<![A-Za-z0-9])' + escapeRegExp(obs.key) + '\\s*(?:=|为)\\s*(-?[0-9]+(?:\\.[0-9]+)?)'), source: 'key' });
    }
    for (const c of candidates) {
      const m1 = c.re.exec(expectBlob);
      if (m1) {
        obs.anchor = Number(m1[1]);
        obs.anchorSource = c.source;
        break;
      }
      const m2 = c.re.exec(allBlob);
      if (m2) {
        obs.anchor = Number(m2[1]);
        obs.anchorSource = c.source + '-text';
        break;
      }
    }
    if (obs.anchor !== undefined) {
      obs.description += `；默认工况锚点 ${obs.anchor}`;
    }
  }
}

/** 由铜匠参数单位反查物理量 → 单位，作为观测量的单位来源 */
function unitMapFromSliders(d: TongjiangData): Map<string, string> {
  const map = new Map<string, string>();
  for (const s of d.sliders || []) {
    if (!s || !s.key || !s.unit) continue;
    const q = inferQuantity({ label: s.label, unit: s.unit, key: s.key });
    if (q === 'unknown') continue;
    if (!map.has(q)) map.set(q, s.unit);
  }
  return map;
}

function buildObservables(d: TongjiangData): BuiltObservable[] {
  const out: BuiltObservable[] = [];
  const unitByQuantity = unitMapFromSliders(d);
  const unitFor = (label: string, key: string, cal?: string): string => {
    const fromCal = calUnit(cal);
    if (fromCal) return fromCal;
    const q = inferQuantity({ label, unit: '', key });
    if (q !== 'unknown') {
      const fromParam = unitByQuantity.get(q);
      if (fromParam) return fromParam;
      const du = defaultUnit(q);
      if (du) return du;
    }
    return '无量纲';
  };
  if (d.main && d.main.key) {
    out.push({
      key: d.main.key,
      label: d.main.label || d.main.key,
      unit: unitFor(d.main.label || d.main.key, d.main.key),
      description: `主观测量：${d.main.label || d.main.key}`,
      precision: 3,
      isDerived: true,
    });
  }
  for (const s of d.subs || []) {
    if (!s || !s.key) continue;
    out.push({
      key: s.key,
      label: s.label || s.key,
      unit: unitFor(s.label || s.key, s.key, s.cal),
      description: s.cal ? `测量口径：${s.cal}` : '课件读数',
      precision: 3,
      isDerived: true,
    });
  }
  if (out.length === 0) {
    out.push({ key: 'main', label: '主观测量', unit: '无量纲', description: '课件主观测输出', precision: 3, isDerived: true });
  }
  extractAnchors(d, out);
  const seen = new Set<string>();
  return out.filter((o) => (seen.has(o.key) ? false : (seen.add(o.key), true)));
}

/**
 * 参数 → 受影响观测量的映射。
 * 依据：课件每个教学步骤的文字里同时出现「参数标签」与「观测量标签」时，认为该参数驱动该观测量；
 * 无法判定时回退到「影响全部观测量」（宁可多报不缺报）。
 */
function buildParams(d: TongjiangData, observables: BuiltObservable[]): BuiltParam[] {
  const allKeys = observables.map((o) => o.key);
  const steps = (d.steps || []).filter(Boolean);
  const blobs = steps.map((s) => [s.tag, s.q, s.unit, s.expect?.text, s.concl, s.ref, (s.points || []).join(' ')].filter(Boolean).join(' '));

  const link = (paramKeys: string[], paramLabels: string[]): string[] => {
    const hits = new Set<string>();
    for (const blob of blobs) {
      const mentioned = paramKeys.some((k) => blob.includes(k)) || paramLabels.some((l) => l && blob.includes(l));
      if (!mentioned) continue;
      for (const o of observables) {
        if (blob.includes(o.label) || blob.includes(o.key)) hits.add(o.key);
      }
    }
    return hits.size ? [...hits] : allKeys;
  };

  const out: BuiltParam[] = [];
  const refState = d.initialState || {};
  for (const s of d.sliders || []) {
    if (!s || !s.key) continue;
    const r = safeRange(s.min, s.max, s.ref, s.step);
    const refValue = refState[s.key];
    const sliderDefault =
      typeof refValue === 'number' && refValue >= r.lo && refValue <= r.hi ? refValue : r.dv;
    out.push({
      key: s.key,
      label: s.label || s.key,
      unit: s.unit || '无量纲',
      min: r.lo,
      max: r.hi,
      step: r.st,
      default: sliderDefault,
      affects: link([s.key], [s.label]),
      description: `铜匠中控台滑块「${s.label || s.key}」`,
      isAdvanced: false,
    });
  }
  for (const s of d.switches || []) {
    if (!s || !s.key) continue;
    // 初始开关状态取自铜匠 REF 对象（课件真实初始工况），缺省才用 0
    const refDefault = refState[s.key];
    out.push({
      key: s.key,
      label: s.label || s.key,
      unit: '开关(0/1)',
      min: 0,
      max: 1,
      step: 1,
      default: typeof refDefault === 'number' ? (refDefault > 0 ? 1 : 0) : 0,
      affects: link([s.key], [s.label]),
      description: `铜匠中控台开关「${s.label || s.key}」`,
      isAdvanced: false,
    });
  }
  if (out.length === 0) {
    out.push({
      key: 'stepIndex',
      label: '教学步骤',
      unit: '步',
      min: 0,
      max: Math.max(1, steps.length - 1),
      step: 1,
      default: 0,
      affects: allKeys,
      description: '课件无连续可调参数，改为按教学步骤推进',
      isAdvanced: false,
    });
  }
  const seen = new Set<string>();
  return out.filter((p) => (seen.has(p.key) ? false : (seen.add(p.key), true)));
}

function buildQuestions(d: TongjiangData, slug: string, ref: any) {
  const list = (d.quiz?.list || []).filter(Boolean);
  return list.map((q, i) => {
    const opts = (q.opts || []).filter((o) => typeof o === 'string' && o.length > 0);
    const hasOpts = opts.length >= 2;
    const ansIdx = typeof q.ans === 'number' ? q.ans : -1;
    const answerKey = hasOpts && ansIdx >= 0 && ansIdx < opts.length ? String.fromCharCode(65 + ansIdx) : opts[ansIdx] ?? '';
    return {
      id: deterministicUuid(slug + ':q' + i),
      type: hasOpts ? 'single' : 'text',
      stem: (q.q || '').trim() || (d.meta?.title ?? '课件随堂题'),
      options: hasOpts ? opts.map((o, k) => ({ key: String.fromCharCode(65 + k), content: o })) : [],
      correctAnswer: hasOpts ? answerKey : answerKey || (q.ans ?? ''),
      explanation: (q.why || '').trim() || '铜匠课件未提供解析。',
      difficulty: 3,
      tags: [d.meta?.subject ?? '', q.tag ?? '', q.unit ?? '']
        .map((t) => (t === undefined || t === null ? '' : String(t)))
        .filter(Boolean),
      timeLimit: 60,
      textbookRef: ref,
    };
  });
}

function buildTeachingScript(d: TongjiangData, slug: string) {
  const steps = (d.steps || []).filter(Boolean);
  const list = steps.map((s, i) => {
    const narration = [s.expect?.text, s.concl].filter(Boolean).join('；');
    const description = [s.q, s.expect?.text].filter(Boolean).join(' —— ') || s.tag || `第 ${i + 1} 步`;
    return {
      index: i + 1,
      step: i + 1,
      title: s.tag || `第 ${i + 1} 步`,
      description,
      content: description,
      narration: narration || undefined,
      duration: 90,
      params: {},
      targetParams: {},
      annotations: (s.ref || '').trim()
        ? [
            {
              id: deterministicUuid(slug + ':a' + i),
              type: 'text' as const,
              position: [0, 0, 0] as [number, number, number],
              content: s.ref,
              style: { color: '#ffd166', size: 2, opacity: 0.9 },
              createdBy: 'teacher' as const,
              createdAt: 1704067200000,
            },
          ]
        : [],
      points: s.points || [],
      ref: s.ref || '',
      act: s.act,
    };
  });
  const total = Math.max(1, Math.round(list.length * 1.5));
  return {
    simUnitId: slug,
    version: 1,
    totalEstimatedMinutes: total,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    mainline: d.mainline?.q ?? '',
    chain: d.mainline?.chain ?? [],
    steps: list,
  };
}

function resolveRef(loc: CoursewareLocator, d: TongjiangData) {
  const book = PEP_BOOKS.find((b) => b.id === loc.primary.bookId) as PepBook;
  if (!book) throw new Error('未知册次: ' + loc.primary.bookId);
  const chapter = findChapter(book, loc.primary.chapter);
  if (!chapter) throw new Error(`${loc.slug}: ${book.label} 没有第${loc.primary.chapter}章`);
  const section = findSection(chapter, loc.primary.section);
  if (!section) throw new Error(`${loc.slug}: ${chapter.title} 没有第${loc.primary.section}节`);
  const quotes = extractQuotes(d.steps || []);
  const figures = extractFigures(d.steps || []);
  const quote = quotes[0] || (d.steps || []).map((s) => s.concl || '').find((x) => x.length > 8) || d.top?.total || d.meta?.title || '教材原文见本节';
  const ref: any = {
    publisher: '人教版',
    grade: book.grade,
    semester: book.semester,
    subject: loc.subject,
    chapter: `第${chapter.n}章`,
    chapterTitle: chapter.title,
    section: `第${section.n}节`,
    sectionTitle: section.title,
    page: section.page || chapter.page || 1,
    figure: figures[0],
    quote,
    edition: `人教版(2019)·${book.fullTitle}`,
    isbn: undefined,
    sourceBook: book.fullTitle,
    copperLocate: loc.copperLocate,
    copperPage: loc.copperPage,
    formulas: extractFormulas(d.steps || [], d.top?.total),
    experiments: extractExperiments(d.steps || [], d.meta?.type),
    commonMistakes: extractMistakes(d.steps || []),
    examPoints: extractExamPoints(d.steps || []),
    quotes,
    figures,
  };
  if (loc.related) {
    ref.relatedRefs = loc.related.map((r) => {
      const rb = PEP_BOOKS.find((b) => b.id === r.bookId)!;
      const rc = findChapter(rb, r.chapter);
      const rs = rc ? findSection(rc, r.section) : undefined;
      return {
        book: rb.fullTitle,
        chapter: `第${rc?.n ?? r.chapter}章 ${rc?.title ?? ''}`,
        section: `第${rs?.n ?? r.section}节 ${rs?.title ?? ''}`,
        page: rs?.page ?? rc?.page ?? null,
      };
    });
  }
  return ref;
}

/** =====================================================================
 * 手工覆盖表（防止重跑 fill-from-tongjiang 把已核实的开关默认值/锚点回退）
 * ---------------------------------------------------------------------
 * 背景：部分化学课件的开关 default 与铜匠 HTML `KEY : !0/!1` 初始态不一致，
 * 或 observables.schema.json 的锚点与教材算例冲突。此表按 slug 强制写入正确值。
 * ===================================================================== */

/** 按 slug 的开关默认值覆盖表：key → default (0|1) */
const SWITCH_DEFAULT_OVERRIDES: Record<string, Record<string, number>> = {
  'blast-furnace-step': { stove: 1, flux: 1 },
  'bromine-step': { absorb: 1, still: 1 },
  'cement-step': { fine: 1, cool: 1 },
  'chlor-alkali-step': { purify: 1, mem: 1 },
  'coal-gas-step': { desulf: 1 },
  'haber-step': { cat: 1, purify: 1, rec: 1 },
};

/** 按 slug + obsKey 的锚点覆盖表：锚点值 + 出处说明 */
const OBSERVABLE_ANCHOR_OVERRIDES: Record<string, Record<string, { anchor: number; source: string }>> = {
  'insolation-step': {
    noonAlt: { anchor: 73.4, source: 's3 教材算例：40°N 夏至 73°26′ ≈ 73.4°（原 66.6 来自 s5 赤道最低，与默认工况冲突）' },
  },
};

/** 应用开关默认值覆盖（写入 params.schema.json 前） */
function applySwitchOverrides(slug: string, params: BuiltParam[]): BuiltParam[] {
  const tbl = SWITCH_DEFAULT_OVERRIDES[slug];
  if (!tbl) return params;
  let hit = 0;
  for (const p of params) {
    if (Object.prototype.hasOwnProperty.call(tbl, p.key)) {
      p.default = tbl[p.key];
      p.description = (p.description || '') + ` [手工覆盖：参考工况 ${tbl[p.key]}]`;
      hit++;
    }
  }
  if (hit > 0) console.log(`  [开关覆盖] ${slug}: ${hit} 个开关默认值已按参考工况修正`);
  return params;
}

/** 应用观测量锚点覆盖（写入 observables.schema.json 前） */
function applyAnchorOverrides(slug: string, obs: BuiltObservable[]): BuiltObservable[] {
  const tbl = OBSERVABLE_ANCHOR_OVERRIDES[slug];
  if (!tbl) return obs;
  let hit = 0;
  for (const o of obs) {
    if (Object.prototype.hasOwnProperty.call(tbl, o.key)) {
      const { anchor, source } = tbl[o.key];
      (o as any).anchor = anchor;
      (o as any).anchorSource = source;
      o.description = (o.description || '') + ` [锚点覆盖：${anchor} — ${source}]`;
      hit++;
    }
  }
  if (hit > 0) console.log(`  [锚点覆盖] ${slug}: ${hit} 个观测量锚点已按教材算例修正`);
  return obs;
}

function main() {
  if (!fs.existsSync(SRC_DIR)) {
    console.error('源目录不存在: ' + SRC_DIR);
    process.exit(1);
  }
  const files = fs.readdirSync(SRC_DIR).filter((f) => f.endsWith('.html')).sort();
  let ok = 0;
  const report: string[] = [];
  for (const f of files) {
    const d = parseTongjiangFile(path.join(SRC_DIR, f));
    const slug = d.meta?.slug || path.basename(f, '.html');
    const loc = LOCATOR_BY_SLUG.get(slug);
    if (!loc) {
      report.push(`[跳过] ${slug}: 无教材定位记录`);
      continue;
    }
    const ref = resolveRef(loc, d);
    const observables = applyAnchorOverrides(slug, buildObservables(d));
    const params = applySwitchOverrides(slug, buildParams(d, observables));
    const questions = buildQuestions(d, slug, ref);
    const teachingScript = buildTeachingScript(d, slug);

    const dir = path.join(OUT_DIR, slug);
    if (!DRY) fs.mkdirSync(dir, { recursive: true });
    const write = (name: string, data: unknown) => {
      if (!DRY) fs.writeFileSync(path.join(dir, name), JSON.stringify(data, null, 2) + '\n', 'utf8');
    };
    write('params.schema.json', params);
    write('observables.schema.json', observables);
    write('textbook-ref.json', ref);
    write('questions.json', questions);
    write('teaching-script.json', teachingScript);
    ok++;
    report.push(
      `[完成] ${slug.padEnd(22)} ${loc.subject.padEnd(10)} ${ref.chapter} ${ref.chapterTitle} · ${ref.section} ${ref.sectionTitle} p.${ref.page} | 参数 ${params.length} | 观测量 ${observables.length} | 题 ${questions.length} | 步骤 ${teachingScript.steps.length}`,
    );
  }
  console.log(report.join('\n'));
  console.log(`\n共处理 ${ok}/${files.length} 个课件 → ${DRY ? '(dry-run, 未写入)' : OUT_DIR}`);
}

main();
