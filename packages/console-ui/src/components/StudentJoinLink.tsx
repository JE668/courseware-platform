import { useState } from 'react';
import { useConsoleStore } from '../store/consoleStore';

/**
 * 教师端「分享学生入房链接」：用当前 roomId 拼出 /view/?room=<id>，
 * 学生打开后走免登录 join API 换取短时 JWT 并进入课件。
 */
export function StudentJoinLink() {
  const { roomId } = useConsoleStore();
  const [copied, setCopied] = useState(false);

  if (!roomId) return null;

  const joinUrl = `${window.location.origin}/view/?room=${roomId}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 剪贴板不可用：回退到 prompt
      window.prompt('学生入房链接（请复制）', joinUrl);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '4px 10px',
        background: 'var(--color-surface-hover, rgba(255,255,255,0.06))',
        border: '1px solid var(--color-border)',
        borderRadius: 6,
        fontSize: 13,
        color: 'var(--color-text-muted)',
      }}
    >
      <span
        title={joinUrl}
        style={{
          maxWidth: 200,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        /view/?room={roomId.slice(0, 10)}…
      </span>
      <button
        onClick={copy}
        style={{
          background: 'var(--color-primary)',
          color: 'var(--color-bg)',
          border: 'none',
          borderRadius: 4,
          padding: '3px 10px',
          fontSize: 12,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        {copied ? '已复制' : '复制入房链接'}
      </button>
    </div>
  );
}
