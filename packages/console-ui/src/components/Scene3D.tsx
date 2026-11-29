import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { useConsoleStore } from '../store/consoleStore';

interface Scene3DProps {
  courseware: any;
  camera: any;
}

export function Scene3D({ courseware, camera }: Scene3DProps) {
  const { viewMode } = useConsoleStore();
  const modelUrl = courseware?.modelUrl || '/models/default.glb';
  const gltf = useGLTF(modelUrl);
  const gltfScene = (gltf as any)?.scene || (gltf as any)?.default?.scene;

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

      {gltfScene && <primitive object={gltfScene} />}

      <OrbitControls
        enablePan={isTeachingMode}
        enableZoom={isTeachingMode}
        enableRotate={isTeachingMode}
        makeDefault
      />
    </Canvas>
  );
}
