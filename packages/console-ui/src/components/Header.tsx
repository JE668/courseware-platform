import { SyncToggle } from './SyncToggle';
import { ViewModeToggle } from './ViewModeToggle';
import { useConsoleStore } from '../store/consoleStore';

interface HeaderProps {
  courseware: any;
}

export function Header({ courseware }: HeaderProps) {
  const { user, logout, viewMode, setViewMode, sidebarOpen, toggleSidebar } = useConsoleStore();

  return (
    <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56, padding: '0 24', background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button onClick={toggleSidebar} style={{ background: 'none', border: 'none', color: 'var(--color-text)', fontSize: 20, cursor: 'pointer', padding: 8 }}>
          {sidebarOpen ? '⟪' : '⟫'}
        </button>
        <h1 style={{ fontSize: 18, fontWeight: 600 }}>{courseware?.title || '课件平台'}</h1>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <SyncToggle isConnected={true} onToggle={() => {}} />
        <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13, color: 'var(--color-text-muted)' }}>
          <span>{user?.name}</span>
          <button onClick={logout} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: 13, padding: '4px 8px' }}>退出</button>
        </div>
      </div>
    </header>
  );
}