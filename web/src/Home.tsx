import React, { useEffect, useMemo, useState } from 'react';
import { loadCourses } from './data';
import type { Course } from './types';

const SUBJECTS = [
  { id: 'all', label: '全部' },
  { id: 'physics', label: '物理' },
  { id: 'chemistry', label: '化学' },
  { id: 'biology', label: '生物' },
  { id: 'geography', label: '地理' },
  { id: 'math', label: '数学' },
  { id: 'chinese', label: '语文' },
  { id: 'english', label: '英语' },
];

export function Home() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('all');
  const [type, setType] = useState<'all' | '3d'>('all');
  const [q, setQ] = useState('');

  useEffect(() => { loadCourses().then(c => { setCourses(c); setLoading(false); }); }, []);

  const filtered = useMemo(() => courses.filter(c => {
    if (subject !== 'all' && c.subject !== subject) return false;
    if (type === '3d' && !c.hasTongjiang) return false;
    if (q) {
      const s = q.toLowerCase();
      if (!c.title.toLowerCase().includes(s) && !(c.section||'').toLowerCase().includes(s) && !(c.chapter||'').toLowerCase().includes(s)) return false;
    }
    return true;
  }), [courses, subject, type, q]);

  const subjCourses = useMemo(() => courses.filter(c => subject === 'all' || c.subject === subject), [courses, subject]);
  const count3D = subjCourses.filter(c => c.hasTongjiang).length;

  return (
    <div className='home'>
      <div className='hero'>
        <h1>课程资源库</h1>
        <p>{courses.length} 门知识点课件 · {count3D} 门铜匠 3D 交互 · 1631 条飞书教材资源</p>
      </div>
      <div className='filterbar'>
        <div className='fgroup'>
          {SUBJECTS.map(s => (
            <button key={s.id} className={subject === s.id ? 'on' : ''} onClick={() => setSubject(s.id)}>{s.label}</button>
          ))}
        </div>
        <div className='fgroup'>
          <button className={type === 'all' ? 'on' : ''} onClick={() => setType('all')}>全部</button>
          <button className={type === '3d' ? 'on' : ''} onClick={() => setType('3d')}>铜匠 3D{count3D > 0 ? ` (${count3D})` : ''}</button>
        </div>
        <input placeholder='搜索标题 / 章节…' value={q} onChange={e => setQ(e.target.value)} className='search' />
      </div>
      {loading ? <div className='empty'>加载中…</div> :
      filtered.length === 0 ? <div className='empty'>没有匹配的课件</div> :
      <div className='grid'>
        {filtered.map(c => {
          const subjLabel = SUBJECTS.find(s => s.id === c.subject)?.label || c.subject;
          return (
            <a key={c.id} className='card' href={'#/course/' + encodeURIComponent(c.id)}>  
              {c.hasTongjiang && <span className='badge3d'>3D</span>}
              <div className='cardt'>
                <div className='cardtitle'>{c.title}</div>
                <div className='cardmeta'>{subjLabel}{c.grade ? ` · ${c.grade}年级·${c.semester === 1 ? '上' : '下'}` : ''}{c.page ? ` · p.${c.page}` : ''}</div>
              </div>
            </a>
          );
        })}
      </div>}
    </div>
  );
}