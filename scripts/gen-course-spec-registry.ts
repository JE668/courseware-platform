/**
 * 生成课件规格注册表
 * ---------------------------------------------------------------------------
 * 规格文件放在 packages/sim-kernels/src/course-models/specs/<subject>/<slug>.ts，
 * 本脚本扫描目录并生成 specs/index.ts，避免手工维护几十条 import。
 *
 * 导出符号名从文件里实际读取（匹配 export const <name>），因此规格文件里的
 * 命名可以自由（推荐 camelCase + Spec 后缀）。
 *
 * 用法：npx tsx scripts/gen-course-spec-registry.ts
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const SPEC_DIR = path.join(ROOT, 'packages', 'sim-kernels', 'src', 'course-models', 'specs');

if (!fs.existsSync(SPEC_DIR)) {
  console.error('规格目录不存在：' + SPEC_DIR);
  process.exit(1);
}

/** 从规格文件里读出导出的常量名 */
function exportNameOf(file: string): string | null {
  const src = fs.readFileSync(file, 'utf8');
  const m = src.match(/export\s+const\s+([A-Za-z_$][\w$]*)\s*[:=]/);
  return m ? m[1] : null;
}

const files: Array<{ slug: string; subject: string; rel: string; name: string }> = [];
for (const subject of fs.readdirSync(SPEC_DIR).sort()) {
  const subjectDir = path.join(SPEC_DIR, subject);
  if (!fs.statSync(subjectDir).isDirectory()) continue;
  for (const f of fs.readdirSync(subjectDir).sort()) {
    if (!f.endsWith('.ts')) continue;
    const slug = f.replace(/\.ts$/, '');
    const name = exportNameOf(path.join(subjectDir, f));
    if (!name) {
      console.error(`规格文件缺少导出的 const：${f}`);
      process.exit(1);
    }
    files.push({ slug, subject, rel: `./${subject}/${slug}`, name });
  }
}
files.sort((a, b) => (a.slug < b.slug ? -1 : 1));

const lines: string[] = [];
lines.push('/**');
lines.push(' * 课件规格注册表（由 scripts/gen-course-spec-registry.ts 自动生成，请勿手工编辑）');
lines.push(' */');
lines.push('');
lines.push(`import type { CourseSpec } from '../spec';`);
lines.push('');
for (const f of files) {
  lines.push(`import { ${f.name} } from '${f.rel}';`);
}
lines.push('');
lines.push('/** slug → 课件公式规格 */');
lines.push('export const COURSE_SPECS: Record<string, CourseSpec> = {');
for (const f of files) {
  lines.push(`  '${f.slug}': ${f.name},`);
}
lines.push('};');
lines.push('');
lines.push('/** 按 slug 取课件规格；未实现的课件返回 undefined，由内核回退到通用近似模型。 */');
lines.push('export function getCourseSpec(slug: string): CourseSpec | undefined {');
lines.push('  return COURSE_SPECS[slug];');
lines.push('}');
lines.push('');
lines.push(`export const COURSE_SPEC_COUNT = ${files.length};`);

const out = path.join(SPEC_DIR, 'index.ts');
fs.writeFileSync(out, lines.join('\n'), 'utf8');
console.log(`已生成规格注册表：${files.length} 个课件 → ${out}`);
