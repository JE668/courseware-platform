// CI: 校验 dist 构建产物完整（index.html + 数据 + 55 HTML）
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['dist/index.html', 'dist/courses.json', 'dist/resources.json', 'dist/manifest.json', 'dist/unified.json']) {
  if (!existsSync(join(here, f))) throw new Error('dist 缺 ' + f);
}
const n = readdirSync(join(here, 'dist/courses')).filter((x) => x.endsWith('.html')).length;
if (n !== 55) throw new Error('dist/courses 里 HTML 数量 = ' + n + '，应为 55');
console.log('dist 校验通过：index + 4 个 JSON（含 unified）+ 55 铜匠 HTML');