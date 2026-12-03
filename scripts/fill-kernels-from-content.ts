/**
 * 用 packages/teaching-content/knowledge-points/<slug>/ 下已校验的真实教研内容，
 * 重建 packages/sim-kernels/src/<subject>/<slug>/<slug>.ts 内核文件。
 *
 * 求解器选择：
 *   - 若存在课件公式规格 course-models/specs/<subject>/<slug>.ts，
 *     用 buildCourseModel 按教材原文公式求解（精确路线）；
 *   - 否则回退 buildTeachingModel 通用近似模型。
 *
 * 用法：npx tsx scripts/fill-kernels-from-content.ts [--dry]
 */

import fs from 'node:fs';
import path from 'node:path';
import { COURSEWARE_LOCATORS } from './lib/pep-locator';
import { parseTongjiangFile } from './lib/tongjiang-extract';

const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'packages/teaching-content/knowledge-points');
const KERNEL_DIR = path.join(ROOT, 'packages/sim-kernels/src');
const SPEC_DIR = path.join(ROOT, 'packages/sim-kernels/src/course-models/specs');
const COPPER_DIR = path.resolve(ROOT, '..', 'tongjiang-html');
const dry = process.argv.includes('--dry');

function readJson(file: string): any {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function symbolOf(slug: string): string {
  return slug.replace(/[^a-zA-Z0-9]/g, '') + 'Kernel';
}

/** 规格文件里导出的常量名（与 gen-course-spec-registry.ts 同样的读取方式） */
function specExportName(file: string): string | null {
  const src = fs.readFileSync(file, 'utf8');
  const m = src.match(/export\s+const\s+([A-Za-z_$][\w$]*)\s*[:=]/);
  return m ? m[1] : null;
}

function lit(value: unknown, indent = 2): string {
  return JSON.stringify(value, null, indent);
}

let done = 0;
let exact = 0;
let fallback = 0;
const skipped: string[] = [];

for (const loc of COURSEWARE_LOCATORS) {
  const slug = loc.slug;
  const dir = path.join(CONTENT_DIR, slug);
  const paramsFile = path.join(dir, 'params.schema.json');
  const obsFile = path.join(dir, 'observables.schema.json');
  const refFile = path.join(dir, 'textbook-ref.json');
  if (!fs.existsSync(obsFile)) {
    skipped.push(slug);
    continue;
  }

  const params = readJson(paramsFile);
  const observables = readJson(obsFile);
  const ref = readJson(refFile);

  let title = slug;
  let description = '';
  const html = path.join(COPPER_DIR, slug + '.html');
  if (fs.existsSync(html)) {
    try {
      const d = parseTongjiangFile(html);
      title = d.meta?.title || slug;
      const bits = [d.meta?.type, d.top?.total, d.mainline?.q].filter(Boolean);
      description = bits.join(' | ');
    } catch {
      description = '';
    }
  }
  if (!description) description = ref.sectionTitle || '';

  // 公式规格（可选）
  const specFile = path.join(SPEC_DIR, loc.subject, slug + '.ts');
  const useSpec = fs.existsSync(specFile);
  const specName = useSpec ? specExportName(specFile) : null;
  if (useSpec && specName) exact++;
  else fallback++;

  const kernelDir = path.join(KERNEL_DIR, loc.subject, slug);
  const kernelFile = path.join(kernelDir, slug + '.ts');

  const specImport = useSpec && specName
    ? `import { ${specName} } from '../../course-models/specs/${loc.subject}/${slug}';\nimport { buildCourseModel } from '../../course-models/model';\n`
    : '';
  const modelCall = useSpec && specName
    ? `const model = buildCourseModel(${specName}, paramSchema, observableSchema);`
    : `const model = buildTeachingModel(paramSchema, observableSchema);`;
  const solverNote = useSpec && specName
    ? `课件公式规格（course-models/specs/${loc.subject}/${slug}.ts），按教材原文公式求解`
    : `通用近似模型（teaching-model），可由课件公式规格替换`;

  const source = `/**
 * 由 scripts/fill-kernels-from-content.ts 自动生成（铜匠真实教研内容）
 * 课件：${slug} — ${title}
 * 教材：${ref.edition || ''} ${ref.chapter} ${ref.chapterTitle} · ${ref.section} ${ref.sectionTitle}（p.${ref.page}）
 * 溯源引用：${(ref.quote || '').slice(0, 60)}
 * 求解：${solverNote}
 *
 * 请勿手工编辑；重新运行生成脚本即可覆盖。
 */
import { SimKernel, SimParam, TextbookRef } from '@courseware/core';
import { buildTeachingModel, type TeachingObservable } from '../../teaching-model';
${specImport}
const paramSchema: SimParam[] = ${lit(params)};

const observableSchema: TeachingObservable[] = ${lit(observables)};

const textbookRef: TextbookRef = {
  publisher: ${JSON.stringify(ref.publisher)},
  grade: ${ref.grade},
  semester: ${ref.semester},
  subject: ${JSON.stringify(ref.subject)},
  chapter: ${JSON.stringify(ref.chapter)},
  chapterTitle: ${JSON.stringify(ref.chapterTitle)},
  section: ${JSON.stringify(ref.section)},
  sectionTitle: ${JSON.stringify(ref.sectionTitle)},
  page: ${ref.page},
  figure: ${ref.figure ? JSON.stringify(ref.figure) : undefined},
  quote: ${JSON.stringify(ref.quote)},
  edition: ${ref.edition ? JSON.stringify(ref.edition) : undefined},
};

${modelCall}

export const ${symbolOf(slug)}: SimKernel = {
  id: ${JSON.stringify(slug)},
  subject: ${JSON.stringify(loc.subject)},
  grade: ${ref.grade},
  semester: ${ref.semester},
  title: ${JSON.stringify(title)},
  description: ${JSON.stringify(description)},
  paramSchema,
  observableSchema,
  textbookRef,
  solve: model.solve,
  step: model.step,
  observables: model.observables,
  validate: model.validate,
  reset: model.reset,
};
`;

  if (!dry) {
    fs.mkdirSync(kernelDir, { recursive: true });
    fs.writeFileSync(kernelFile, source, 'utf8');
  }
  done++;
  console.log(`[${done}/54] ${slug.padEnd(22)} ${loc.subject.padEnd(10)} ${(useSpec && specName ? '公式规格' : '通用近似').padEnd(8)} 参数${params.length} 观测${observables.length}`);
}

console.log(`\n共生成 ${done} 个内核文件（公式规格 ${exact} 个 / 通用近似 ${fallback} 个）${dry ? '（dry-run，未写入）' : ''}${skipped.length ? '，跳过 ' + skipped.length + ' 个无内容目录：' + skipped.join(',') : ''}`);
