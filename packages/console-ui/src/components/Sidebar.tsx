import { hasTongjiangCourse } from '../lib/tongjiang';
import { useConsoleStore } from '../store/consoleStore';
import { ParamPanel } from './ParamPanel';
import { ReplayPanel } from './ReplayPanel';
import { TeacherToolsPanel } from './TeacherToolsPanel';
import { TeachingFlowPanel } from './TeachingFlowPanel';
import { ViewModeToggle } from './ViewModeToggle';

interface SidebarProps {
  courseware: any;
}

/**
 * 铜匠课件：整套交互都在它自己的 HTML（iframe）里，
 * 我们生成的参数面板 / 教学流程对它无效，左侧整个不渲染，
 * 只给一个「铜匠课件」标识 + 模式切换，避免占位/误导。
 */
function TongjiangNotice() {
  const { viewMode, setViewMode } = useConsoleStore();
  return (
    <aside
      style={{
        width: 200,
        background: 'var(--color-surface)',
        borderLeft: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        padding: 16,
        gap: 12,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 12,
          color: 'var(--color-primary)',
          background: 'rgba(56,189,248,0.12)',
          border: '1px solid rgba(56,189,248,0.35)',
          borderRadius: 6,
          padding: '4px 8px',
          alignSelf: 'flex-start',
        }}
      >
        铜匠课件 · 已接入
      </div>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--color-muted)' }}>
        本课件由铜匠原生 3D 交互课件驱动，参数与教学流程都在右侧课件内操作。
      </p>
      <button
        onClick={() => setViewMode(viewMode === 'teaching' ? 'student' : 'teaching')}
        style={{
          marginTop: 'auto',
          padding: '8px 10px',
          fontSize: 13,
          borderRadius: 6,
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface-hover)',
          color: 'var(--color-text)',
          cursor: 'pointer',
        }}
      >
        {viewMode === 'teaching' ? '切到学生模式' : '切到教学模式'}
      </button>
    </aside>
  );
}

export function Sidebar({ courseware }: SidebarProps) {
  // 注意：hook 必须在任何提前 return 之前调用（rules-of-hooks）
  const { viewMode, setViewMode } = useConsoleStore();
  const isTongjiang = hasTongjiangCourse(courseware);
  if (isTongjiang) {
    return <TongjiangNotice />;
  }

  return (
    <aside
      style={{
        width: 320,
        background: 'var(--color-surface)',
        borderLeft: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {viewMode === 'teaching' ? (
          <>
            <ParamPanel courseware={courseware} />
            <TeachingFlowPanel courseware={courseware} />
            <TeacherToolsPanel />
          </>
        ) : (
          <>
            <ParamPanel courseware={courseware} />
            <ReplayPanel />
          </>
        )}
      </div>
    </aside>
  );
}
