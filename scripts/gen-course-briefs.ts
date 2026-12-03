/**
 * 为每个铜匠课件生成「课件规格简报」，供单课件模型（course-models/specs）编写时取用。
 *
 * 用法：npx tsx scripts/gen-course-briefs.ts [--out .tmp/research/briefs]
 *
 * 每份简报包含：
 *   - 参数表（key / label / 单位 / 范围 / 默认值）
 *   - 观测量表（key / label / 单位 / 口径）
 *   - 教材公式原文（steps[].eq）与标定常数原文（steps[].eqCal）
 *   - 每个步骤的 expect 文本（其中含课件给出的具体数值，是标定依据）
 */

import fs from 'node:fs';
import path from 'node:path';
import { parseTongjiangFile } from './lib/tongjiang-extract';

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, '..', 'tongjiang-html');
const CONTENT_DIR = path.join(ROOT, 'packages', 'teaching-content', 'knowledge-points');

function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const outDir = path.resolve(ROOT, arg('--out', '.tmp/research/briefs'));
fs.mkdirSync(outDir, { recursive: true });

const files = fs.readdirSync(SRC_DIR).filter((f) => f.endsWith('.html')).sort();
let written = 0;

for (const file of files) {
  const slug = file.replace(/\.html$/, '');
  const d = parseTongjiangFile(path.join(SRC_DIR, file));
  const contentDir = path.join(CONTENT_DIR, slug);
  const params = fs.existsSync(path.join(contentDir, 'params.schema.json'))
    ? JSON.parse(fs.readFileSync(path.join(contentDir, 'params.schema.json'), 'utf8'))
    : [];
  const observables = fs.existsSync(path.join(contentDir, 'observables.schema.json'))
    ? JSON.parse(fs.readFileSync(path.join(contentDir, 'observables.schema.json'), 'utf8'))
    : [];

  const lines: string[] = [];
  lines.push(`# 课件规格简报 · ${slug}`);
  lines.push('');
  lines.push(`- 标题：${d.meta?.title ?? ''}`);
  lines.push(`- 学科：${d.meta?.subject ?? ''}｜类型：${d.meta?.type ?? ''}`);
  lines.push(`- 教材定位：${d.meta?.locate ?? ''}`);
  lines.push(`- 核心公式：${d.top?.total ?? ''}`);
  lines.push('');
  lines.push('## 参数（来自 params.schema.json）');
  lines.push('');
  lines.push('| key | label | 单位 | 范围 | 默认 |');
  lines.push('| --- | --- | --- | --- | --- |');
  for (const p of params) {
    lines.push(`| ${p.key} | ${p.label} | ${p.unit} | ${p.min}..${p.max} | ${p.default} |`);
  }
  lines.push('');
  lines.push('## 观测量（来自 observables.schema.json）');
  lines.push('');
  lines.push('| key | label | 单位 | 口径 |');
  lines.push('| --- | --- | --- | --- |');
  for (const o of observables) {
    lines.push(`| ${o.key} | ${o.label} | ${o.unit} | ${o.description} |`);
  }
  lines.push('');
  lines.push('## 教学步骤（eq = 教材公式原文，eqCal = 标定常数原文）');
  lines.push('');
  for (const [i, s] of (d.steps || []).entries()) {
    lines.push(`### 步骤 ${i + 1} · ${s.tag ?? ''}`);
    lines.push('');
    if (s.q) lines.push(`- 教学问题：${s.q}`);
    if (s.expect?.text) lines.push(`- 期望现象：${s.expect.text}`);
    if (s.concl) lines.push(`- 结论：${s.concl}`);
    if (s.ref) lines.push(`- 溯源：${s.ref}`);
    lines.push(`- 公式：${s.eq ?? '（本步无公式）'}`);
    lines.push(`- 标定：${s.eqCal ?? '（无）'}`);
    lines.push('');
  }
  if (d.quiz?.list?.length) {
    lines.push('## 随堂题（含解析，可用于核对物理量）');
    lines.push('');
    for (const q of d.quiz.list) {
      lines.push(`- 【${q.tag ?? ''}】${q.q}`);
      lines.push(`  - 选项：${(q.opts || []).join(' / ')}`);
      lines.push(`  - 解析：${q.why ?? ''}`);
    }
    lines.push('');
  }

  fs.writeFileSync(path.join(outDir, `${slug}.md`), lines.join('\n'), 'utf8');
  written++;
}

console.log(`已生成 ${written} 份课件规格简报 → ${outDir}`);
