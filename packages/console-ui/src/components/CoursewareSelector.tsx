import React from 'react';
import { useConsoleStore } from '../store/consoleStore';

interface CoursewareSelectorProps {
  onSelect: (courseware: any) => void;
}

export function CoursewareSelector({ onSelect }: CoursewareSelectorProps) {
  const { coursewares, fetchCoursewares, loading } = useConsoleStore();

  React.useEffect(() => {
    fetchCoursewares();
  }, [fetchCoursewares]);

  if (loading) {
    return (
      <div style={{ padding: 48, textAlign: 'center', color: 'var(--color-text-muted)' }}>
        加载课件列表...
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 24 }}>选择课件</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {coursewares.map((cw: any) => (
          <div
            key={cw.id}
            onClick={() => onSelect(cw)}
            style={{
              padding: 20,
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 12,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseOver={e => e.currentTarget.style.borderColor = 'var(--color-primary)'}
            onMouseOut={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
          >
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{cw.title}</h3>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 12 }}>
              {cw.description}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11, padding: '2px 8px', background: 'var(--color-surface-hover)', borderRadius: 4 }}>
                {cw.subject}
              </span>
              <span style={{ fontSize: 11, padding: '2px 8px', background: 'var(--color-surface-hover)', borderRadius: 4 }}>
                {cw.grade}年级
              </span>
              <span style={{ fontSize: 11, padding: '2px 8px', background: 'var(--color-surface-hover)', borderRadius: 4 }}>
                {cw.isPublished ? '已发布' : '草稿'}
              </span>
            </div>
          </div>
        ))}
        {coursewares.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 48, color: 'var(--color-text-muted)' }}>
            暂无课件，请先创建
          </div>
        )}
      </div>
    </div>
  );
}
