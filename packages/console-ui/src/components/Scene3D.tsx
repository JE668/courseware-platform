import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useConsoleStore } from '../store/consoleStore';

interface Scene3DProps {
  courseware: any;
  camera: any;
}

export function Scene3D({ courseware: _courseware, camera }: Scene3DProps) {
  const { viewMode } = useConsoleStore();
  const isTeachingMode = viewMode === 'teaching';

  return (
    <Canvas
      camera={{ position: camera?.position || [0, 5, 10], fov: camera?.fov || 50 }}
      onCreated={({ gl }) => { gl.setClearColor(0x1a1a2e, 1); }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={['#1a1a2e']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <directionalLight position={[-5, 5, -5]} intensity={0.5} />

      {/* 教师主控台占位场景：真实 3D 演示在学生端(student-viewer)按 kernelId/sceneType 渲染 */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshStandardMaterial color="#4a90d9" />
      </mesh>
      <gridHelper args={[20, 20, '#333355', '#252540']} />

      <OrbitControls
        enablePan={isTeachingMode}
        enableZoom={isTeachingMode}
        enableRotate={isTeachingMode}
        makeDefault
      />
    </Canvas>
  );
}
