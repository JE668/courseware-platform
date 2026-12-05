import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(__dirname, '..');
const CONTENT = path.join(ROOT, 'packages/teaching-content/knowledge-points');
const BRIEF = path.join(ROOT, '.tmp/research/briefs');
const slugs = fs.readdirSync(CONTENT).filter(d => fs.existsSync(path.join(CONTENT, d, 'observables.schema.json'))).sort();
const out: string[] = [];
for (const slug of slugs) {
  const params = JSON.parse(fs.readFileSync(path.join(CONTENT, slug, 'params.schema.json'), 'utf8'));
  const obs = JSON.parse(fs.readFileSync(path.join(CONTENT, slug, 'observables.schema.json'), 'utf8'));
  const bp = path.join(BRIEF, slug + '.md');
  const brief = fs.existsSync(bp) ? fs.readFileSync(bp, 'utf8') : '';
  const title = (brief.match(/- 标题：(.+)/) || [])[1] || slug;
  const loc = (brief.match(/- 教材定位：(.+)/) || [])[1] || '';
  const core = (brief.match(/- 核心公式：(.+)/) || [])[1] || '';
  const eqs = Array.from(brief.matchAll(/^- 公式：(.+)$/gm)).map(m => m[1]);
  const cals = Array.from(brief.matchAll(/^- 标定：(.+)$/gm)).map(m => m[1]);
  out.push('## ' + slug + ' | ' + title);
  out.push('LOC ' + loc + ' || CORE ' + core);
  out.push('P ' + params.map((p: any) => p.key + ':' + p.default + '[' + p.min + '..' + p.max + '](' + (p.label || '') + (p.unit ? '/' + p.unit : '') + ')').join(' '));
  out.push('O ' + obs.map((o: any) => o.key + ':' + (o.unit || '') + (o.anchor !== undefined ? '@' + o.anchor : '') + (o.label ? '(' + o.label + ')' : '')).join(' '));
  out.push('EQ ' + eqs.join(' ;; '));
  out.push('CAL ' + cals.join(' ;; '));
  out.push('');
}
fs.writeFileSync(path.join(ROOT, '.tmp/research/spec-digest.md'), out.join('\n'));
console.log('digests for ' + slugs.length + ' courses');