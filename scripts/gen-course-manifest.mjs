// 生成 web/public/manifest.json：列出 web/public/courses/ 下可用的铜匠课件 slug。
// 55 门单文件 Three.js HTML 课件现在以 web/ 为唯一存放处。
import { readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const coursesDir = join(here, '../web/public/courses');
const slugs = readdirSync(coursesDir)
  .filter((f) => f.endsWith('.html'))
  .map((f) => f.replace(/\.html$/, ''))
  .sort();
const out = join(here, '../web/public/manifest.json');
writeFileSync(out, JSON.stringify(slugs));
console.log(`[gen-course-manifest] ${slugs.length} 门铜匠课件 -> web/public/manifest.json`);