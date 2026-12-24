import { useState } from 'react';
import { useConsoleStore } from '../store/consoleStore';

export function TeacherToolsPanel() {
  const { annotations, clearAnnotations, roomId, saveCamera, camera, getReplay } =
    useConsoleStore();
  const [replayData, setReplayData] = useState<any[]>([]);
  const [showReplay, setShowReplay] = useState(false);

  const handleClearAnnotations = async () => {
    clearAnnotations();
  };

  const handleSaveCamera = async () => {
    if (roomId && camera) {
      await saveCamera(roomId, camera);
      alert('相机位置已保存');
    }
  };

  const handleLoadReplay = async () => {
    if (roomId) {
      const data = await getReplay(roomId);
      setReplayData(data);
      setShowReplay(true);
    }
  };

  const handleExportOffline = () => {
    alert('离线包导出功能开发中...');
  };

  return (
    <div style={{ padding: 16, overflowY: 'auto', flex: 1 }}>
      <h2
        style={{
          fontSize: 14,
          fontWeight: 600,
          color: 'var(--color-text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: 16,
        }}
      >
        教师工具
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <ToolButton label="保存当前相机位置" onClick={handleSaveCamera} icon="📷" />
        <ToolButton
          label="清除所有标注"
          onClick={handleClearAnnotations}
          icon="🗑️"
          variant="danger"
        />
        <ToolButton label="加载回放数据" onClick={handleLoadReplay} icon="⏪" />
        <ToolButton label="导出离线包" onClick={handleExportOffline} icon="📦" />
      </div>

      {showReplay && replayData.length > 0 && (
        <div
          style={{
            marginTop: 24,
            padding: 12,
            background: 'var(--color-surface-hover)',
            borderRadius: 8,
          }}
        >
          <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
            回放记录 ({replayData.length} 条)
          </h3>
          <div
            style={{
              maxHeight: 200,
              overflowY: 'auto',
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
              color: 'var(--color-text-muted)',
            }}
          >
            {replayData.slice(-20).map((item, i) => (
              <div
                key={i}
                style={{ padding: '4px 0', borderBottom: '1px solid var(--color-border)' }}
              >
                {new Date(item.timestamp).toLocaleTimeString()} -{' '}
                {JSON.stringify(item).slice(0, 80)}...
              </div>
            ))}
          </div>
        </div>
      )}

      <div
        style={{
          marginTop: 24,
          padding: 12,
          background: 'var(--color-surface-hover)',
          borderRadius: 8,
        }}
      >
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
          当前标注 ({annotations.length})
        </h3>
        <div
          style={{
            maxHeight: 150,
            overflowY: 'auto',
            fontSize: 11,
            color: 'var(--color-text-muted)',
          }}
        >
          {annotations.slice(-10).map((ann, i) => (
            <div key={i} style={{ padding: '4px 0' }}>
              {new Date(ann.createdAt).toLocaleTimeString()} - {ann.type || 'annotation'}
            </div>
          ))}
          {annotations.length === 0 && (
            <div style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: 16 }}>
              暂无标注
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ToolButton({
  label,
  onClick,
  icon,
  variant = 'default',
}: {
  label: string;
  onClick: () => void;
  icon: string;
  variant?: 'default' | 'danger';
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 16px',
        background: variant === 'danger' ? 'rgba(239, 68, 68, 0.1)' : 'var(--color-surface-hover)',
        border: `1px solid ${variant === 'danger' ? 'var(--color-error)' : 'var(--color-border)'}`,
        borderRadius: 8,
        color: variant === 'danger' ? 'var(--color-error)' : 'var(--color-text)',
        fontSize: 13,
        fontWeight: 500,
        transition: 'all 0.2s ease',
      }}
      onMouseOver={(e) =>
        (e.currentTarget.style.background =
          variant === 'danger' ? 'rgba(239, 68, 68, 0.2)' : 'var(--color-border)')
      }
      onMouseOut={(e) =>
        (e.currentTarget.style.background =
          variant === 'danger' ? 'rgba(239, 68, 68, 0.1)' : 'var(--color-surface-hover)')
      }
    >
      <span style={{ fontSize: 16 }}>{icon}</span>
      <span>{label}</span>
    </button>
  );
}
