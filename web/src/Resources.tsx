import React, { useEffect, useMemo, useState } from 'react';
import { loadResources } from './data';
import type { Resource } from './types';

const SUBJECTS = ['all','物理','化学','生物','地理','数学','语文','英语'];
const TYPES = [
  { id: 'all', label: '全部' },
  { id: '微课堂', label: '微课堂' },
  { id: '互动课件', label: '互动课件' },
  { id: '实验视频', label: '实验视频' },
  { id: '视频', label: '视频类' },
  { id: 'PPT', label: 'PPT' },
  { id: '科普视频', label: '科普视频' },
];

function matchType(r: Resource, t: string): boolean {
  if (t === 'all') return true;
  if (t === '视频') return (r.type || '').includes('视频') || r.type === '听说';
  if (t === 'PPT') return (r.type || '').toUpperCase().includes('PPT');
  return (r.type || '').includes(t);
}

export function Resources() {
  const [res, setRes] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('all');
  const [type, setType] = useState('all');
  const [q, setQ] = useState('');

  useEffect(() => { loadResources().then(r => { setRes(r); setLoading(false); }); }, []);

  const filtered = useMemo(() => res.filter(r => {
    if (subject !== 'all' && r.subject !== subject) return false;
    if (!matchType(r, type)) return false;
    if (q) {
      const s = q.toLowerCase();
      if (!r.title.toLowerCase().includes(s) && !(r.chapter||'').toLowerCase().includes(s)) return false;
    }
    return true;
  }), [res, subject, type, q]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    const base = res.filter(r => subject === 'all' || r.subject === subject);
    for (const t of TYPES) c[t.id] = t.id === 'all' ? base.length : base.filter(r => matchType(r, t.id)).length;
    return c;
  }, [res, subject]);

  return (
    <div className='home'>
      <div className='hero'>
        <h1>教材目录 · 飞书资源</h1>
        <p>{res.length} 条资源 · 按人教版 PEP 树组织 + 主题桶</p>
      </div>
      <div className='filterbar'>
        <div className='fgroup'>
          {SUBJECTS.map(s => (
            <button key={s} className={subject === s ? 'on' : ''} onClick={() => setSubject(s)}>{s === 'all' ? '全部' : s}</button>
          ))}
        </div>
        <div className='fgroup'>
          {TYPES.map(t => (
            <button key={t.id} className={type === t.id ? 'on' : ''} onClick={() => setType(t.id)}>{t.label}{counts[t.id] > 0 ? ` (${counts[t.id]})` : ''}</button>
          ))}
        </div>
        <input placeholder='搜索标题 / 章节…' value={q} onChange={e => setQ(e.target.value)} className='search' />
      </div>
      {loading ? <div className='empty'>加载中…</div> :
      filtered.length === 0 ? <div className='empty'>没有匹配「{type !== 'all' ? TYPES.find(t=>t.id===type)?.label : ''}」的条目</div> :
      <div className='reslist'>
        {filtered.slice(0, 400).map(r => (
          <div key={r.id} className='resrow'>
            <span className='restype'>{r.type}</span>
            <a className='restitle' href={r.url} target='_blank' rel='noreferrer'>{r.title} {r.alive === false ? '（链接失效）' : ''} ↗</a>
            <span className='resmeta'>{r.subject}{r.chapter ? ' · ' + r.chapter : ''}{r.mapNote ? ' · ' + r.mapNote : ''}</span>
          </div>
        ))}
        {filtered.length > 400 && <div className='morehint'>仅显示前 400 条，继续缩小筛选范围…（共 {filtered.length} 条）</div>}
      </div>}
    </div>
  );
}