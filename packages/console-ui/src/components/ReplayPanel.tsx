import { useConsoleStore } from '../store/consoleStore';

export function ReplayPanel() {
  const { replayBuffer, isReplaying, replaySpeed, setReplaySpeed, setIsReplaying, clearReplay } =
    useConsoleStore();

  if (!replayBuffer.length) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: 'var(--color-text-muted)' }}>
        暂无回放数据
      </div>
    );
  }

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
        回放面板
      </h2>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16 }}>
        <button
          onClick={() => setIsReplaying(!isReplaying)}
          style={{
            padding: '8px 16px',
            background: isReplaying ? 'var(--color-error)' : 'var(--color-primary)',
            color: 'var(--color-bg)',
            border: 'none',
            borderRadius: 6,
            fontWeight: 500,
          }}
        >
          {isReplaying ? '暂停' : '播放'}
        </button>
        <span style={{ flex: 1, textAlign: 'center', fontWeight: 500 }}>速度: {replaySpeed}x</span>
        <select
          value={replaySpeed}
          onChange={(e) => setReplaySpeed(Number(e.target.value))}
          style={{
            padding: '4px 8px',
            background: 'var(--color-surface-hover)',
            border: '1px solid var(--color-border)',
            borderRadius: 4,
            color: 'var(--color-text)',
          }}
        >
          <option value={0.5}>0.5x</option>
          <option value={1}>1x</option>
          <option value={2}>2x</option>
          <option value={4}>4x</option>
        </select>
        <button
          onClick={clearReplay}
          style={{
            padding: '8px 16px',
            background: 'var(--color-surface-hover)',
            border: '1px solid var(--color-border)',
            borderRadius: 6,
            color: 'var(--color-text-muted)',
          }}
        >
          清空
        </button>
      </div>

      <div
        style={{
          maxHeight: 300,
          overflowY: 'auto',
          fontSize: 11,
          fontFamily: 'var(--font-mono)',
          color: 'var(--color-text-muted)',
        }}
      >
        {replayBuffer.slice(-100).map((item, i) => (
          <div
            key={i}
            style={{
              padding: '4px 0',
              borderBottom: '1px solid var(--color-border)',
              display: 'flex',
              gap: 12,
            }}
          >
            <span style={{ color: 'var(--color-primary)' }}>
              {new Date(item.timestamp).toLocaleTimeString()}
            </span>
            <span>[{item.type}]</span>
            <span>{JSON.stringify(item.payload).slice(0, 100)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
