#!/usr/bin/env node
/**
 * 依据 knowledge-points/<subject>/<slug> 的 4-JSON，生成三科（math/chinese/english）
 * 的 sim-kernels 内核文件（复用 buildTeachingModel 通用模型）。
 *
 * 用法：node scripts/generate-hs-kernels.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'packages/teaching-content/knowledge-points');
const KERNEL_DIR = path.join(ROOT, 'packages/sim-kernels/src');

const SUBJECTS = ['math', 'chinese', 'english'];

function readJson(f) { return JSON.parse(fs.readFileSync(f, 'utf8')); }
function symbolOf(slug) { return slug.replace(/[^a-zA-Z0-9]/g, '') + 'Kernel'; }

// knowledge-points 是扁平结构：每个知识点一个顶层目录，subject 存在 textbook-ref.json 里。
// 按 subject 归拢，只为三科生成内核。
const bySubject = { math: [], chinese: [], english: [] };
for (const slug of fs.readdirSync(CONTENT_DIR)) {
  const refFile = path.join(CONTENT_DIR, slug, 'textbook-ref.json');
  if (!fs.existsSync(refFile)) continue;
  const ref = readJson(refFile);
  if (SUBJECTS.includes(ref.subject)) bySubject[ref.subject].push(slug);
}

for (const subject of SUBJECTS) {
  const slugs = bySubject[subject];
  if (slugs.length === 0) { console.warn(`skip subject ${subject} (无知识点)`); continue; }
  const kernelSubDir = path.join(KERNEL_DIR, subject);
  fs.mkdirSync(kernelSubDir, { recursive: true });

  const exportsList = [];

  for (const slug of slugs) {
    const dir = path.join(CONTENT_DIR, slug);
    const params = readJson(path.join(dir, 'params.schema.json'));
    const observables = readJson(path.join(dir, 'observables.schema.json'));
    const ref = readJson(path.join(dir, 'textbook-ref.json'));
    const script = readJson(path.join(dir, 'teaching-script.json'));

    const symbol = symbolOf(slug);
    exportsList.push({ slug, symbol });

    const kernelDir = path.join(kernelSubDir, slug);
    fs.mkdirSync(kernelDir, { recursive: true });
    const outPath = path.join(kernelDir, `${slug}.ts`);

    // subject 字面量类型需要断言，因为 ref.subject 是 string
    const grade = ref.grade;

    const lines = [];
    lines.push(`/**`);
    lines.push(` * ${subject} 课件内核 — ${ref.sectionTitle || slug}`);
    lines.push(` * 教材：${ref.edition || '人教版'} ${ref.chapterTitle || ''} ${ref.sectionTitle || ''}`);
    lines.push(` * 由 scripts/generate-hs-kernels.js 依据教研内容自动生成，请勿手工编辑。`);
    lines.push(` */`);
    lines.push(`import { SimKernel, SimParam, TextbookRef } from '@courseware/core';`);
    lines.push(`import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';`);
    lines.push(``);
    lines.push(`const paramSchema: SimParam[] = ${JSON.stringify(params, null, 2)};`);
    lines.push(``);
    lines.push(`const observableSchema: TeachingObservable[] = ${JSON.stringify(observables, null, 2)};`);
    lines.push(``);
    lines.push(`const textbookRef: TextbookRef = ${JSON.stringify({ ...ref, subject, figure: undefined }, null, 2)};`);
    lines.push(``);
    lines.push(`const model = buildTeachingModel(paramSchema, observableSchema);`);
    lines.push(``);
    lines.push(`export const ${symbol}: SimKernel = {`);
    lines.push(`  id: ${JSON.stringify(slug)},`);
    lines.push(`  subject: ${JSON.stringify(subject)} as never,`);
    lines.push(`  grade: ${grade} as never,`);
    lines.push(`  semester: ${ref.semester},`);
    lines.push(`  title: ${JSON.stringify(ref.sectionTitle || slug)},`);
    lines.push(`  description: ${JSON.stringify(script.mainline || slug)},`);
    lines.push(`  paramSchema,`);
    lines.push(`  observableSchema,`);
    lines.push(`  textbookRef,`);
    lines.push(`  solve: model.solve,`);
    lines.push(`  step: model.step,`);
    lines.push(`  observables: model.observables,`);
    lines.push(`  validate: model.validate,`);
    lines.push(`  reset: model.reset,`);
    lines.push(`};`);
    lines.push(``);

    fs.writeFileSync(outPath, lines.join('\n'));
  }

  // 生成 subject/index.ts
  const idxLines = [];
  idxLines.push(`// Auto-generated ${subject} subject index`);
  idxLines.push(``);
  for (const { slug, symbol } of exportsList) {
    idxLines.push(`import { ${symbol} } from './${slug}/${slug}';`);
  }
  idxLines.push(``);
  idxLines.push(`export const ${subject}Kernels = [`);
  for (const { symbol } of exportsList) {
    idxLines.push(`  ${symbol},`);
  }
  idxLines.push(`];`);
  idxLines.push(``);

  fs.writeFileSync(path.join(kernelSubDir, 'index.ts'), idxLines.join('\n'));
  console.log(`✅ ${subject}: 生成 ${exportsList.length} 个内核 + index.ts`);
}

console.log(`\n🎉 三科内核生成完成`);
