import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Html, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { CoursewareViewer } from './components/CoursewareViewer'
import { SyncPanel } from './components/SyncPanel'
import { ParamPanel } from './components/ParamPanel'
import { QuestionPanel } from './components/QuestionPanel'
import { useCoursewareStore } from './stores/coursewareStore'
import { useSyncStore } from './stores/syncStore'
import './App.css'

function Scene() {
  const { currentUnit, isLoading } = useCoursewareStore()
  
  if (isLoading || !currentUnit) {
    return (
      <Html fullscreen>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          color: '#e2e8f0',
          fontSize: '1.5rem'
        }}>
          加载课件中...
        </div>
      </Html>
    )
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
  )
}

export default function App() {
  const { initialize, loadUnit } = useCoursewareStore()
  const { connect, connectionState } = useSyncStore()
  const [showQuestionPanel, setShowQuestionPanel] = useState(false)

  useEffect(() => {
    initialize()
    connect()
    
    // Load default unit for demo
    const params = new URLSearchParams(window.location.search)
    const unitId = params.get('unit') || 'physics-optics-convex-lens'
    loadUnit(unitId)
  }, [initialize, connect, loadUnit])

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <h1>课件学习端</h1>
          <span className="unit-badge">{useCoursewareStore.getState().currentUnit?.title || '未选择课件'}</span>
        </div>
        <div className="header-right">
          <SyncPanel />
          <ConnectionIndicator state={connectionState} />
        </div>
      </header>
      
      <main className="main">
        <div className="canvas-container">
          <Canvas 
            camera={{ position: [0, 5, 10], fov: 50 }}
            onCreated={({ gl }) => {
              gl.setPixelRatio(Math.min(window.devicePixelRatio, 2))
              gl.shadowMap.enabled = true
              gl.shadowMap.type = THREE.PCFSoftShadowMap
              gl.toneMapping = THREE.ACESFilmicToneMapping
              gl.toneMappingExposure = 1
            }}
            style={{ width: '100%', height: '100%' }}
          >
            <Scene />
          </Canvas>
        </div>
        
        <aside className="sidebar">
          <ParamPanel />
          {showQuestionPanel && <QuestionPanel onClose={() => setShowQuestionPanel(false)} />}
        </aside>
      </main>
      
      <footer className="footer">
        <button 
          className="btn-questions"
          onClick={() => setShowQuestionPanel(true)}
        >
          练习题 ({useCoursewareStore.getState().currentUnit?.questions?.length || 0})
        </button>
        <div className="footer-info">
          courseware-platform v1.0.0 | CC BY-NC 4.0
        </div>
      </footer>
    </div>
  )
}

function ConnectionIndicator({ state }: { state: string }) {
  const colors = {
    connecting: '#f59e0b',
    connected: '#22c55e',
    disconnected: '#ef4444',
    reconnecting: '#f59e0b',
  }
  
  const labels = {
    connecting: '连接中...',
    connected: '已连接',
    disconnected: '断开连接',
    reconnecting: '重连中...',
  }

  return (
    <div className="connection-indicator">
      <span 
        className="connection-dot"
        style={{ backgroundColor: colors[state as keyof typeof colors] || '#6b7280' }}
      />
      <span>{labels[state as keyof typeof labels] || state}</span>
    </div>
  )
}
