/**
 * 从「课件卡片」生成 CourseSpec 源文件
 * ---------------------------------------------------------------------------
 * 卡片放在 packages/sim-kernels/src/course-models/cards/<subject>.json，
 * 每门课一张卡：标题、教材定位、公式原文、标定常数、查表数据、观测量表达式。
 * 观测量标签 / 单位 / 说明默认取 packages/teaching-content/knowledge-points/<slug>/observables.schema.json，
 * 卡片里写了同名字段则以卡片为准。
 *
 * 用法：npx tsx scripts/gen-spec-files.ts [subject...]
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const CARD_DIR = path.join(ROOT, 'packages/sim-kernels/src/course-models/cards');
const SPEC_DIR = path.join(ROOT, 'packages/sim-kernels/src/course-models/specs');
const CONTENT_DIR = path.join(ROOT, 'packages/teaching-content/knowledge-points');

interface CardObservable {
  key: string;
  expr: string;
  formula?: string;
  label?: string;
  unit?: string;
  desc?: string;
  precision?: number;
}
interface Card {
  title: string;
  loc?: string;
  formulas?: string[];
  constants?: Record<string, number>;
  tables?: Record<string, number[]>;
  observables: CardObservable[];
  events?: Array<{ key: string; expr: string; threshold: number; type: string; message: string; gte?: boolean }>;
  warnings?: string[];
}

function camel(slug: string): string {
  return slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
}

function q(value: string): string {
  return JSON.stringify(value);
}

function fmtObj(rec: Record<string, unknown>): string {
  const entries = Object.entries(rec).map(([k, v]) => `    ${k}: ${typeof v === 'string' ? q(v) : JSON.stringify(v)},`);
  return entries.join('\n');
}

const subjects = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(CARD_DIR).filter(f => f.endsWith('.json'));
let written = 0;

for (const file of subjects) {
  const cardFile = path.join(CARD_DIR, file.endsWith('.json') ? file : file + '.json');
  if (!fs.existsSync(cardFile)) { console.error('卡片不存在：' + cardFile); continue; }
  const subject = path.basename(cardFile, '.json');
  const cards = JSON.parse(fs.readFileSync(cardFile, 'utf8')) as Record<string, Card>;
  const outDir = path.join(SPEC_DIR, subject);
  fs.mkdirSync(outDir, { recursive: true });

  for (const [slug, card] of Object.entries(cards)) {
    const obsFile = path.join(CONTENT_DIR, slug, 'observables.schema.json');
    const schema: any[] = fs.existsSync(obsFile) ? JSON.parse(fs.readFileSync(obsFile, 'utf8')) : [];
    const schemaMap = new Map(schema.map(o => [o.key, o]));

    const lines: string[] = [];
    lines.push('/**');
    lines.push(` * 课件规格 · ${slug}（${card.title}）`);
    lines.push(' * ---------------------------------------------------------------------------');
    if (card.loc) lines.push(` * 教材：${card.loc}`);
    for (const f of card.formulas ?? []) lines.push(` * 公式原文：${f}`);
    lines.push(' *');
    lines.push(' * 本文件由 scripts/gen-spec-files.ts 从 packages/sim-kernels/src/course-models/cards/' + subject + '.json 生成；');
    lines.push(' * 修改请改卡片后重新生成。');
    lines.push(' */');
    lines.push('');
    lines.push("import type { CourseSpec } from '../../spec';");
    lines.push('');
    lines.push(`export const ${camel(slug)}Spec: CourseSpec = {`);
    lines.push(`  id: ${q(slug)},`);
    lines.push(`  title: ${q(card.title)},`);
    if (card.constants) { lines.push('  constants: {'); lines.push(fmtObj(card.constants)); lines.push('  },'); }
    if (card.tables) {
      lines.push('  tables: {');
      for (const [k, v] of Object.entries(card.tables)) lines.push(`    ${k}: [${v.map(x => Number(x)).join(', ')}],`);
      lines.push('  },');
    }
    lines.push('  observables: {');
    for (const o of card.observables) {
      const s = schemaMap.get(o.key) ?? {};
      const label = o.label ?? s.label ?? o.key;
      const unit = o.unit ?? s.unit ?? '';
      const desc = o.desc ?? s.description ?? '';
      const precision = o.precision ?? s.precision;
      lines.push(`    ${o.key}: {`);
      lines.push(`      expr: ${q(o.expr)},`);
      lines.push(`      label: ${q(label)},`);
      lines.push(`      unit: ${q(unit)},`);
      lines.push(`      desc: ${q(desc)},`);
      if (o.formula) lines.push(`      formula: ${q(o.formula)},`);
      if (typeof precision === 'number') lines.push(`      precision: ${precision},`);
      lines.push('    },');
    }
    lines.push('  },');
    if (card.events?.length) {
      lines.push('  events: [');
      for (const e of card.events) {
        lines.push('    {');
        lines.push(`      key: ${q(e.key)},`);
        lines.push(`      expr: ${q(e.expr)},`);
        lines.push(`      threshold: ${e.threshold},`);
        lines.push(`      type: ${q(e.type)},`);
        lines.push(`      message: ${q(e.message)},`);
        if (typeof e.gte === 'boolean') lines.push(`      gte: ${e.gte},`);
        lines.push('    },');
      }
      lines.push('  ],');
    }
    if (card.warnings?.length) {
      lines.push('  warnings: [');
      for (const w of card.warnings) lines.push(`    ${q(w)},`);
      lines.push('  ],');
    }
    lines.push('};');
    lines.push('');
    fs.writeFileSync(path.join(outDir, slug + '.ts'), lines.join('\n'), 'utf8');
    written++;
  }
}

console.log(`已生成 ${written} 份课件规格`);