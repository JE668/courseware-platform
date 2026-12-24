interface ViewModeToggleProps {
  viewMode: 'teaching' | 'student';
  onChange: (mode: 'teaching' | 'student') => void;
}

export function ViewModeToggle({ viewMode, onChange }: ViewModeToggleProps) {
  return (
    <div
      style={{
        display: 'flex',
        background: 'var(--color-surface-hover)',
        border: '1px solid var(--color-border)',
        borderRadius: 8,
        padding: 4,
      }}
    >
      <button
        onClick={() => onChange('teaching')}
        style={{
          padding: '8px 16px',
          background: viewMode === 'teaching' ? 'var(--color-primary)' : 'transparent',
          color: viewMode === 'teaching' ? 'var(--color-bg)' : 'var(--color-text)',
          border: 'none',
          borderRadius: 6,
          fontSize: 12,
          fontWeight: 500,
          cursor: 'pointer',
        }}
      >
        教学模式
      </button>
      <button
        onClick={() => onChange('student')}
        style={{
          padding: '8px 16px',
          background: viewMode === 'student' ? 'var(--color-primary)' : 'transparent',
          color: viewMode === 'student' ? 'var(--color-bg)' : 'var(--color-text)',
          border: 'none',
          borderRadius: 6,
          fontSize: 12,
          fontWeight: 500,
          cursor: 'pointer',
        }}
      >
        学生模式
      </button>
    </div>
  );
}
