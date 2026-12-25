import React from 'react';
import {
  COURSE_TYPE_FILTERS,
  CourseTypeFilter,
  coursewareMatchesType,
  hasTongjiangCourse,
} from '../lib/tongjiang';
import { useConsoleStore } from '../store/consoleStore';
import { TextbookCatalog } from './TextbookCatalog';

interface CoursewareSelectorProps {
  onSelect: (courseware: any) => void;
}

// 顶层视图：课件选择 / 教材目录
type SelectorView = 'courseware' | 'catalog';

// 科目中文标签（数据库里 subject 可能是中文或英文 slug）
const SUBJECT_LABELS: Record<string, string> = {
  chemistry: '化学',
  physics: '物理',
  biology: '生物',
  geography: '地理',
  math: '数学',
  chinese: '语文',
  english: '英语',
  化学: '化学',
  物理: '物理',
  生物: '生物',
  地理: '地理',
  数学: '数学',
  语文: '语文',
  英语: '英语',
};
const subjectLabel = (s: string) => SUBJECT_LABELS[s] || s;
const SUBJECT_ORDER = ['数学', '语文', '英语', '化学', '物理', '生物', '地理'];

// 课件 / 教材目录 视图切换条
function ViewTabs({ view, onChange }: { view: SelectorView; onChange: (v: SelectorView) => void }) {
  const tabs: { id: SelectorView; label: string }[] = [
    { id: 'courseware', label: '课件' },
    { id: 'catalog', label: '教材目录' },
  ];
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {tabs.map((t) => {
        const active = view === t.id;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            style={{
              padding: '4px 12px',
              fontSize: 13,
              borderRadius: 14,
              cursor: 'pointer',
              border: '1px solid ' + (active ? 'var(--color-primary)' : 'var(--color-border)'),
              background: active ? 'var(--color-primary)' : 'transparent',
              color: active ? '#fff' : 'var(--color-text-muted)',
            }}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

export function CoursewareSelector({ onSelect }: CoursewareSelectorProps) {
  const { coursewares, fetchCoursewares, loading } = useConsoleStore();
  const [subjectFilter, setSubjectFilter] = React.useState<string | null>(null);
  const [typeFilter, setTypeFilter] = React.useState<CourseTypeFilter['id']>('all');
  const [view, setView] = React.useState<SelectorView>('courseware');

  React.useEffect(() => {
    fetchCoursewares();
  }, [fetchCoursewares]);

  // 科目分组：subject -> coursewares
  const bySubject = React.useMemo(() => {
    const map = new Map<string, any[]>();
    for (const cw of coursewares) {
      const subj = subjectLabel(cw.subject);
      if (!map.has(subj)) map.set(subj, []);
      map.get(subj)!.push(cw);
    }
    return map;
  }, [coursewares]);

  // 科目筛选条（按固定顺序，其余科目追加在后）
  const allSubjects = React.useMemo(() => {
    const keys = [...bySubject.keys()];
    const ordered = SUBJECT_ORDER.filter((s) => keys.includes(s));
    return [...ordered, ...keys.filter((k) => !SUBJECT_ORDER.includes(k))];
  }, [bySubject]);

  // 当前展示的课件（受筛选影响），按章节分组
  const visible = React.useMemo(() => {
    let list = subjectFilter ? bySubject.get(subjectFilter) || [] : coursewares;
    if (typeFilter !== 'all') list = list.filter((cw) => coursewareMatchesType(cw, typeFilter));
    return list;
  }, [typeFilter, subjectFilter, bySubject, coursewares]);

  // 章节 -> coursewares（chapter 存在 tags[1]，缺失归入「其他」）
  const byChapter = React.useMemo(() => {
    const map = new Map<string, any[]>();
    for (const cw of visible) {
      const ch = (cw.tags && cw.tags[1]) || '其他';
      if (!map.has(ch)) map.set(ch, []);
      map.get(ch)!.push(cw);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh'));
  }, [visible]);

  if (loading) {
    return (
      <div style={{ padding: 48, textAlign: 'center', color: 'var(--color-text-muted)' }}>
        加载课件列表...
      </div>
    );
  }

  if (view === 'catalog') {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <ViewTabs view={view} onChange={setView} />
        <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
          <TextbookCatalog />
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        maxWidth: 1200,
        width: '100%',
        margin: '0 auto',
        padding: 24,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 16 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>选择课件</h1>
        <ViewTabs view={view} onChange={setView} />
      </div>

      {/* 科目筛选条 */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <button
          onClick={() => setSubjectFilter(null)}
          style={{
            padding: '6px 14px',
            fontSize: 13,
            borderRadius: 16,
            cursor: 'pointer',
            border:
              '1px solid ' +
              (subjectFilter === null ? 'var(--color-primary)' : 'var(--color-border)'),
            background: subjectFilter === null ? 'var(--color-primary)' : 'var(--color-surface)',
            color: subjectFilter === null ? '#fff' : 'var(--color-text)',
          }}
        >
          全部 ({coursewares.length})
        </button>
        {allSubjects.map((subj) => {
          const active = subjectFilter === subj;
          return (
            <button
              key={subj}
              onClick={() => setSubjectFilter(active ? null : subj)}
              style={{
                padding: '6px 14px',
                fontSize: 13,
                borderRadius: 16,
                cursor: 'pointer',
                border: '1px solid ' + (active ? 'var(--color-primary)' : 'var(--color-border)'),
                background: active ? 'var(--color-primary)' : 'var(--color-surface)',
                color: active ? '#fff' : 'var(--color-text)',
              }}
            >
              {subj} ({(bySubject.get(subj) || []).length})
            </button>
          );
        })}
      </div>

      {/* 类型一键筛选条：铜匠 / 飞书 / 微课堂 / 互动课件 / 视频 / PPT */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {COURSE_TYPE_FILTERS.map((f) => {
          const active = typeFilter === f.id;
          const count =
            f.id === 'all'
              ? coursewares.length
              : coursewares.filter((cw) => coursewareMatchesType(cw, f.id)).length;
          return (
            <button
              key={f.id}
              onClick={() => setTypeFilter(active && f.id !== 'all' ? 'all' : f.id)}
              style={{
                padding: '4px 12px',
                fontSize: 12,
                borderRadius: 14,
                cursor: 'pointer',
                border: '1px solid ' + (active ? 'var(--color-primary)' : 'var(--color-border)'),
                background: active ? 'var(--color-primary)' : 'transparent',
                color: active ? '#fff' : 'var(--color-text-muted)',
              }}
            >
              {f.label}
              {count > 0 ? ' ' + count : ''}
            </button>
          );
        })}
      </div>

      {/* 可滚动的分组列表 */}
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, paddingRight: 4 }}>
        {byChapter.length === 0 && (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--color-text-muted)' }}>
            没有匹配的课件（可调整筛选条件）
          </div>
        )}
        {byChapter.map(([chapter, items]) => (
          <div key={chapter} style={{ marginBottom: 24 }}>
            <h2
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: 'var(--color-text-muted)',
                margin: '0 0 12px',
                paddingBottom: 8,
                borderBottom: '1px solid var(--color-border)',
              }}
            >
              {chapter} <span style={{ fontSize: 12 }}>({items.length})</span>
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: 12,
              }}
            >
              {items.map((cw: any) => (
                <div
                  key={cw.id}
                  onClick={() => onSelect(cw)}
                  style={{
                    padding: 16,
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 10,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.borderColor = 'var(--color-primary)')}
                  onMouseOut={(e) => (e.currentTarget.style.borderColor = 'var(--color-border)')}
                >
                  <h3
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      margin: 0,
                      lineHeight: 1.4,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      flexWrap: 'wrap',
                    }}
                  >
                    {cw.title}
                    {hasTongjiangCourse(cw) && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 500,
                          padding: '1px 6px',
                          borderRadius: 4,
                          color: 'var(--color-primary)',
                          background: 'rgba(56,189,248,0.14)',
                          border: '1px solid rgba(56,189,248,0.35)',
                        }}
                      >
                        铜匠
                      </span>
                    )}
                  </h3>
                  {cw.description && (
                    <p
                      style={{
                        fontSize: 12,
                        color: 'var(--color-text-muted)',
                        margin: 0,
                        lineHeight: 1.4,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {cw.description}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'auto' }}>
                    <span
                      style={{
                        fontSize: 11,
                        padding: '2px 8px',
                        background: 'var(--color-surface-hover)',
                        borderRadius: 4,
                      }}
                    >
                      {subjectLabel(cw.subject)}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        padding: '2px 8px',
                        background: 'var(--color-surface-hover)',
                        borderRadius: 4,
                      }}
                    >
                      {cw.grade}年级
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        padding: '2px 8px',
                        background: 'var(--color-surface-hover)',
                        borderRadius: 4,
                      }}
                    >
                      {cw.isPublished ? '已发布' : '草稿'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
