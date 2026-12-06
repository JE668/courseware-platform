import { useConsoleStore } from '../store/consoleStore';
import { ParamPanel } from './ParamPanel';
import { TeachingFlowPanel } from './TeachingFlowPanel';
import { TeacherToolsPanel } from './TeacherToolsPanel';
import { ReplayPanel } from './ReplayPanel';
import { ViewModeToggle } from './ViewModeToggle';
import { hasTongjiangCourse } from '../lib/tongjiang';

interface SidebarProps {
  courseware: any;
}

export function Sidebar({ courseware }: SidebarProps) {
  const { viewMode, setViewMode } = useConsoleStore();
  // 铜匠课件的参数/交互都在它自己的 HTML 里，我们生成的参数滑块对它无效，隐藏掉
  const isTongjiang = hasTongjiangCourse(courseware);

  return (
    <aside style={{ width: 320, background: 'var(--color-surface)', borderLeft: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column' }}>
      <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {viewMode === 'teaching' ? (
          <>
            {!isTongjiang && <ParamPanel courseware={courseware} />}
            <TeachingFlowPanel courseware={courseware} />
            <TeacherToolsPanel />
          </>
        ) : (
          <>
            {!isTongjiang && <ParamPanel courseware={courseware} />}
            <ReplayPanel />
          </>
        )}
      </div>
    </aside>
  );
}
