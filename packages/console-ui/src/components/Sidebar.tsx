import { useConsoleStore } from '../store/consoleStore';
import { ParamPanel } from './ParamPanel';
import { TeachingFlowPanel } from './TeachingFlowPanel';
import { TeacherToolsPanel } from './TeacherToolsPanel';
import { ReplayPanel } from './ReplayPanel';
import { ViewModeToggle } from './ViewModeToggle';

interface SidebarProps {
  courseware: any;
}

export function Sidebar({ courseware }: SidebarProps) {
  const { viewMode, setViewMode } = useConsoleStore();

  return (
    <aside style={{ width: 320, background: 'var(--color-surface)', borderLeft: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column' }}>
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
