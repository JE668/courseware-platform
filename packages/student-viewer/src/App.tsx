import { Html, OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import './App.css';
import { CoursewareViewer } from './components/CoursewareViewer';
import { ParamPanel } from './components/ParamPanel';
import { QuestionPanel } from './components/QuestionPanel';
import { SyncPanel } from './components/SyncPanel';
import { hasTongjiangCourse, tongjiangSrc } from './lib/tongjiang';
import { useCoursewareStore } from './stores/coursewareStore';
import { useSyncStore } from './stores/syncStore';

const API_BASE = (import.meta.env?.VITE_API_BASE as string | undefined) || '/api';

interface JoinResult {
  room: {
    id: string;
    status: string;
    coursewareId: string;
    currentParams: Record<string, number>;
    cameraState: any;
    annotations: any[];
  };
  courseware: any;
  token: string;
  expiresIn: number;
}

function Scene() {
  const { currentUnit, isLoading } = useCoursewareStore();

  if (isLoading || !currentUnit) {
    return (
      <Html fullscreen>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            color: '#e2e8f0',
            fontSize: '1.5rem',
          }}
        >
          加载课件中...
        </div>
      </Html>
    );
  }

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 5, 10]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 20, 10]} intensity={1} castShadow />
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={2}
        maxDistance={50}
      />
      <CoursewareViewer unit={currentUnit} />
    </>
  );
}

export default function App() {
  const { initialize, loadUnit, currentUnit } = useCoursewareStore();
  const { connect, connectionState, joinRoom } = useSyncStore();
  const [showQuestionPanel, setShowQuestionPanel] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomId = params.get('room');
    const unitId = params.get('unit');

    let cancelled = false;

    async function boot() {
      try {
        if (roomId) {
          // 学生入房：调用免登录 join API 换取短时 JWT + 课件
          const res = await fetch(API_BASE + '/rooms/' + encodeURIComponent(roomId) + '/join', {
            headers: { Accept: 'application/json' },
          });
          if (!res.ok) throw new Error('入房失败 (HTTP ' + res.status + ')');
          const data = (await res.json()) as JoinResult;
          if (cancelled) return;

          // 保存 token，并立即连接 /ws 同步
          localStorage.setItem('courseware_token', data.token);
          if (data.courseware?.simUnitId || data.room?.coursewareId) {
            await loadUnit(data.courseware.simUnitId || data.room.coursewareId);
          }
          await initialize();
          connect();
          // 延迟连接建立后加入房间（学生角色）
          setTimeout(() => joinRoom(roomId, 'student', data.token), 600);
        } else {
          // 无 room 参数：直接按 unit 加载课件（演示模式）
          await initialize();
          await loadUnit(unitId || 'physics-optics-convex-lens');
          connect();
        }
      } catch (e) {
        if (cancelled) return;
        setJoinError(e instanceof Error ? e.message : String(e));
        await initialize();
        await loadUnit(unitId || 'physics-optics-convex-lens');
        connect();
      }
    }

    boot();
    return () => {
      cancelled = true;
    };
  }, [initialize, loadUnit, connect, joinRoom]);

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <h1>课件学习端</h1>
          <span className="unit-badge">{currentUnit?.title || '未选择课件'}</span>
        </div>
        <div className="header-right">
          <SyncPanel />
          <ConnectionIndicator state={connectionState} />
        </div>
      </header>

      {joinError && (
        <div style={{ padding: '8px 16px', background: '#7f1d1d', color: '#fecaca', fontSize: 13 }}>
          入房失败：{joinError}（已回退到演示模式）
        </div>
      )}

      <main className="main">
        <div className="canvas-container">
          {hasTongjiangCourse(currentUnit) ? (
            // 铜匠单文件 Three.js 课件：直接 iframe 加载，替代装饰性 3D 画布
            <iframe
              key={currentUnit?.id}
              src={tongjiangSrc(currentUnit!.id)}
              title={currentUnit?.title || '课件'}
              style={{ width: '100%', height: '100%', border: 'none', background: '#1a1a2e' }}
              allow="fullscreen"
            />
          ) : (
            <Canvas
              camera={{ position: [0, 5, 10], fov: 50 }}
              onCreated={({ gl }) => {
                gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
                gl.shadowMap.enabled = true;
                gl.shadowMap.type = THREE.PCFSoftShadowMap;
                gl.toneMapping = THREE.ACESFilmicToneMapping;
                gl.toneMappingExposure = 1;
              }}
              style={{ width: '100%', height: '100%' }}
            >
              <Scene />
            </Canvas>
          )}
        </div>

        <aside className="sidebar">
          {!hasTongjiangCourse(currentUnit) && <ParamPanel />}
          {showQuestionPanel && <QuestionPanel onClose={() => setShowQuestionPanel(false)} />}
        </aside>
      </main>

      <footer className="footer">
        <button className="btn-questions" onClick={() => setShowQuestionPanel(true)}>
          练习题 ({useCoursewareStore.getState().currentUnit?.questions?.length || 0})
        </button>
        <div className="footer-info">courseware-platform v1.0.0 | CC BY-NC 4.0</div>
      </footer>
    </div>
  );
}

function ConnectionIndicator({ state }: { state: string }) {
  const colors = {
    connecting: '#f59e0b',
    connected: '#22c55e',
    disconnected: '#ef4444',
    reconnecting: '#f59e0b',
  };

  const labels = {
    connecting: '连接中...',
    connected: '已连接',
    disconnected: '断开连接',
    reconnecting: '重连中...',
  };

  return (
    <div className="connection-indicator">
      <span
        className="connection-dot"
        style={{ backgroundColor: colors[state as keyof typeof colors] || '#6b7280' }}
      />
      <span>{labels[state as keyof typeof labels] || state}</span>
    </div>
  );
}
