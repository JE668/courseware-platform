/**
 * 课件规格校验
 * ---------------------------------------------------------------------------
 * 校验 packages/sim-kernels/src/course-models/specs 下的每份 CourseSpec：
 *   1. 覆盖性：observables.schema.json 的每个 key 都要有对应表达式；
 *   2. 可求值：默认参数下所有表达式都能求出有限数值或文本；
 *   3. 锚点一致：带 anchor 的观测量，默认工况结果应与教材锚点相符；
 *   4. 标识符合法：表达式引用的变量必须是参数、查表、常量或其它观测量。
 *
 * 用法：npx tsx scripts/validate-course-specs.ts [--verbose]
 */

import fs from 'node:fs';
import path from 'node:path';
import { getCourseSpec } from '../packages/sim-kernels/src/course-models/specs';
import { evaluateStrict, usedVariables } from '../packages/sim-kernels/src/course-models/expr';

const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'packages', 'teaching-content', 'knowledge-points');
const VERBOSE = process.argv.includes('--verbose');

interface Param {
  key: string;
  default: number;
  min: number;
  max: number;
}
interface Observable {
  key: string;
  anchor?: number;
}

/** 锚点比对容差：相对 8% 或绝对 0.05，取较宽者 */
function anchorOk(actual: number, anchor: number): boolean {
  const tol = Math.max(Math.abs(anchor) * 0.08, 0.05);
  return Math.abs(actual - anchor) <= tol;
}

const slugs = fs
  .readdirSync(CONTENT_DIR)
  .filter((d) => fs.existsSync(path.join(CONTENT_DIR, d, 'observables.schema.json')))
  .filter((d) => fs.existsSync(path.join(CONTENT_DIR, d, 'params.schema.json')))
  .sort();

let okCount = 0;
const missing: string[] = [];
const problems: string[] = [];

for (const slug of slugs) {
  const spec = getCourseSpec(slug);
  if (!spec) {
    missing.push(slug);
    continue;
  }
  const params: Param[] = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, slug, 'params.schema.json'), 'utf8'));
  const observables: Observable[] = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, slug, 'observables.schema.json'), 'utf8'));

  const vars: Record<string, number | string | number[]> = {};
  for (const p of params) vars[p.key] = p.default;
  if (spec.constants) for (const [k, v] of Object.entries(spec.constants)) vars[k] = v;
  if (spec.tables) for (const [k, v] of Object.entries(spec.tables)) vars[k] = v;
  vars.time = 0;

  const localProblems: string[] = [];

  for (const o of observables) {
    if (!spec.observables[o.key]) {
      localProblems.push(`观测量 ${o.key} 没有对应表达式`);
    }
  }
  const known = new Set([...Object.keys(vars), ...Object.keys(spec.observables)]);
  for (const [key, def] of Object.entries(spec.observables)) {
    for (const id of usedVariables(def.expr)) {
      if (!known.has(id)) localProblems.push(`${key} 的表达式引用了未知标识符 ${id}`);
    }
  }

  // 按声明顺序链式求值：后一个观测量可引用前面的结果
  for (const [key, def] of Object.entries(spec.observables)) {
    try {
      const value = evaluateStrict(def.expr, { vars });
      if (typeof value === 'number' || typeof value === 'string') vars[key] = value;
      if (typeof value === 'number') {
        if (!Number.isFinite(value)) localProblems.push(`${key} 求值不是有限数值`);
        const anchor = observables.find((o) => o.key === key)?.anchor;
        if (typeof anchor === 'number' && !anchorOk(value, anchor)) {
          localProblems.push(`${key} 默认工况 = ${Number(value.toFixed(4))}，与教材锚点 ${anchor} 不符`);
        }
      } else if (typeof value !== 'string') {
        localProblems.push(`${key} 求值类型异常`);
      }
    } catch (err) {
      localProblems.push(`${key} 表达式求值失败：${(err as Error).message}`);
    }
  }

  if (localProblems.length === 0) {
    okCount++;
    if (VERBOSE) console.log(`OK   ${slug}`);
  } else {
    problems.push(`[${slug}] ` + localProblems.join('；'));
  }
}

console.log(`规格校验通过 ${okCount}/${slugs.length} 个课件`);
if (missing.length) console.log(`未编写规格（${missing.length}）：${missing.join(', ')}`);
if (problems.length) {
  console.log(`\n发现 ${problems.length} 个课件存在问题：`);
  for (const p of problems) console.log('  - ' + p);
  process.exitCode = 1;
}
