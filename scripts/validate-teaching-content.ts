/**
 * 校验 packages/teaching-content/knowledge-points/<slug>/ 下生成的教研内容是否符合
 * packages/core 的 Zod 契约（零容错）。
 *
 * 用法：npx tsx scripts/validate-teaching-content.ts
 */

import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import {
  SimParamSchema,
  SimObservableSchema,
  TextbookRefSchema,
  QuestionSchema,
  TeachingScriptSchema,
} from '../packages/core/src/zod/index.ts';

const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'packages/teaching-content/knowledge-points');

const paramsArr = z.array(SimParamSchema);
const obsArr = z.array(SimObservableSchema);
const qArr = z.array(QuestionSchema);

let fail = 0;
let checked = 0;
let legacy = 0;
const problems: string[] = [];

for (const slug of fs.readdirSync(DIR).sort()) {
  const dir = path.join(DIR, slug);
  if (!fs.statSync(dir).isDirectory()) continue;
  const read = (n: string) => JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'));

  // 未被铜匠内容覆盖的旧目录只有模板占位文件，跳过（单独统计）
  if (!fs.existsSync(path.join(dir, 'observables.schema.json'))) {
    legacy++;
    continue;
  }

  let params: any[], obs: any[], ref: any, questions: any[], script: any;
  const t = (label: string, r: { success: boolean; error?: any }) => {
    if (!r.success) {
      fail++;
      problems.push(`${slug} · ${label}: ${r.error?.issues?.map((i: any) => i.path.join('.') + ' ' + i.message).join(' | ')}`);
      return false;
    }
    return true;
  };

  const rp = t('params.schema.json', paramsArr.safeParse(read('params.schema.json')));
  const ro = t('observables.schema.json', obsArr.safeParse(read('observables.schema.json')));
  const rr = t('textbook-ref.json', TextbookRefSchema.safeParse(read('textbook-ref.json')));
  const rq = t('questions.json', qArr.safeParse(read('questions.json')));
  const rs = t('teaching-script.json', TeachingScriptSchema.safeParse(read('teaching-script.json')));
  if (!rp || !ro || !rr || !rq || !rs) continue;

  params = read('params.schema.json');
  obs = read('observables.schema.json');
  ref = read('textbook-ref.json');
  questions = read('questions.json');
  script = read('teaching-script.json');

  const obsKeys = new Set(obs.map((o: any) => o.key));
  for (const p of params) {
    for (const a of p.affects || []) {
      if (!obsKeys.has(a)) {
        fail++;
        problems.push(`${slug} · params.${p.key}.affects 引用了不存在的观测量 ${a}`);
      }
    }
  }
  if (ref.publisher !== '人教版') {
    fail++;
    problems.push(`${slug} · publisher 必须是「人教版」`);
  }
  if (script.simUnitId !== slug) {
    fail++;
    problems.push(`${slug} · teaching-script.simUnitId 与目录名不一致`);
  }
  const uuids = new Set(questions.map((q: any) => q.id));
  if (uuids.size !== questions.length) {
    fail++;
    problems.push(`${slug} · questions.id 存在重复`);
  }
  checked++;
}

console.log(`校验通过 ${checked} 个知识点（铜匠真实内容），失败 ${fail} 项；未填充旧目录 ${legacy} 个`);
if (problems.length) {
  console.log(problems.slice(0, 80).join('\n'));
  process.exit(1);
}
