import { useConsoleStore } from '../store/consoleStore';
import { Header } from './Header';
import { Scene3D } from './Scene3D';
import { Sidebar } from './Sidebar';

interface ConsoleLayoutProps {
  courseware: any;
}

export function ConsoleLayout({ courseware }: ConsoleLayoutProps) {
  const { camera } = useConsoleStore();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: 'var(--color-bg)',
      }}
    >
      <Header courseware={courseware} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar courseware={courseware} />
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Scene3D courseware={courseware} camera={camera} />
        </main>
      </div>
    </div>
  );
}
