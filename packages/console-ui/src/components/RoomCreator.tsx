import React from 'react';
import { useConsoleStore } from '../store/consoleStore';

interface RoomCreatorProps {
  courseware: any;
  onCreate: (room: { id: string; coursewareId: string }) => void;
}

export function RoomCreator({ courseware, onCreate }: RoomCreatorProps) {
  const { createRoom, loading } = useConsoleStore();
  const [name, setName] = React.useState('默认教室');

  const handleCreate = async () => {
    try {
      const roomId = await createRoom(courseware.id);
      onCreate({ id: roomId, coursewareId: courseware.id });
    } catch (err) {
      alert('创建教室失败: ' + (err as Error).message);
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 480, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 24 }}>创建教室</h1>
      <div style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>课件: {courseware.title}</h3>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{courseware.description}</p>
      </div>
      <div style={{ marginBottom: 24 }}>
        <label
          style={{
            display: 'block',
            fontSize: 13,
            marginBottom: 6,
            color: 'var(--color-text-muted)',
          }}
        >
          教室名称
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{
            width: '100%',
            padding: '12px 16px',
            fontSize: 14,
            background: 'var(--color-surface-hover)',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            color: 'var(--color-text)',
            boxSizing: 'border-box',
          }}
        />
      </div>
      <button
        onClick={handleCreate}
        disabled={loading}
        style={{
          width: '100%',
          padding: '14px',
          fontSize: 14,
          fontWeight: 600,
          background: 'var(--color-primary)',
          color: 'var(--color-bg)',
          border: 'none',
          borderRadius: 8,
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.6 : 1,
        }}
      >
        {loading ? '创建中...' : '创建教室并开始上课'}
      </button>
    </div>
  );
}
