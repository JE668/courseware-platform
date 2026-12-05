/**
 * 课件规格默认工况读数报告
 * ---------------------------------------------------------------------------
 * 用法：npx tsx scripts/report-course-readings.ts [slug...]
 * 打印每个已编写 CourseSpec 在默认参数下的观测量取值，便于逐课比对铜匠参考工况。
 */
import fs from 'node:fs';
import path from 'node:path';
import { getCourseSpec } from '../packages/sim-kernels/src/course-models/specs';
import { evaluateStrict } from '../packages/sim-kernels/src/course-models/expr';

const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'packages', 'teaching-content', 'knowledge-points');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));

function round(v: number): number {
  return Math.round(v * 10000) / 10000;
}

for (const slug of fs.readdirSync(CONTENT_DIR).sort()) {
  if (only.length > 0 && !only.includes(slug)) continue;
  const spec = getCourseSpec(slug);
  if (!spec) continue;
  const pFile = path.join(CONTENT_DIR, slug, 'params.schema.json');
  if (!fs.existsSync(pFile)) continue;
  const params = JSON.parse(fs.readFileSync(pFile, 'utf8')) as Array<{ key: string; default: number }>;
  const vars: Record<string, unknown> = {};
  for (const p of params) vars[p.key] = p.default;
  if (spec.constants) Object.assign(vars, spec.constants);
  if (spec.tables) Object.assign(vars, spec.tables);
  vars.time = 0;
  const out: string[] = [];
  for (const [key, def] of Object.entries(spec.observables)) {
    let value: unknown;
    try {
      value = evaluateStrict(def.expr, { vars });
    } catch (err) {
      value = 'ERR:' + (err as Error).message;
    }
    vars[key] = value;
    out.push(`${key}=${typeof value === 'number' ? round(value) : value}`);
  }
  console.log(slug + ' :: ' + out.join(' | '));
}
