// 生成 courses-manifest.json：列出 packages/console-ui/public/courses/ 下可用的课件 slug。
// console-ui 构建前运行（prebuild），产物在包根 courses-manifest.json，构建时被 Vite import 内联进 bundle。
// Scene3D 用它判断当前课件 simUnitId 是否有真实铜匠 HTML，有则 iframe 加载 courses/<slug>.html。
import { readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const coursesDir = join(here, '../packages/console-ui/public/courses');
const slugs = readdirSync(coursesDir)
  .filter((f) => f.endsWith('.html'))
  .map((f) => f.replace(/\.html$/, ''))
  .sort();
const out = join(here, '../packages/console-ui/courses-manifest.json');
writeFileSync(out, JSON.stringify(slugs));
console.log(`[gen-course-manifest] ${slugs.length} 门铜匠课件 -> courses-manifest.json`);
