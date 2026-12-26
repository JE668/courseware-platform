// CI: 校验 55 门铜匠 HTML 与 manifest.json 完全同步
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const htmls = readdirSync(join(here, 'public/courses'))
  .filter((f) => f.endsWith('.html'))
  .map((f) => f.slice(0, -5))
  .sort();
const man = JSON.parse(readFileSync(join(here, 'public/manifest.json'), 'utf8')).slice().sort();
const miss = man.filter((s) => !htmls.includes(s));
const extra = htmls.filter((s) => !man.includes(s));
if (miss.length) throw new Error('manifest 里有、但 public/courses 缺 HTML: ' + miss.join(','));
if (extra.length) throw new Error('public/courses 多出来的 HTML（不在 manifest）: ' + extra.join(','));
console.log('OK: ' + htmls.length + ' 门铜匠 HTML 与 manifest 完全一致');