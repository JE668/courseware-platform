import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useConsoleStore } from '../store/consoleStore';
// 铜匠课件 HTML 存放于 publicDir=courses（构建时进 dist/courses，nginx 直接 serve）。
// courses-manifest.json 由 scripts/gen-course-manifest.mjs 在构建前生成，构建时被 Vite 内联进 bundle，
// 运行时无需 fetch。iframe 只加载当前课件那一个 HTML，避免把 49MB 全打进 JS bundle。
import courseManifest from '../../courses-manifest.json';
const COURSE_IDS: Set<string> = new Set(courseManifest);

interface Scene3DProps {
  courseware: any;
  camera: any;
}

/** 按学科给主题色 */
const SUBJECT_COLORS: Record<string, string> = {
  physics: '#8b5cf6',
  chemistry: '#06b6d4',
  biology: '#22c55e',
  geography: '#f59e0b',
  math: '#3b82f6',
  chinese: '#dc2626',
  english: '#16a34a',
};

/** 教师主控台 3D 预览：按学科渲染不同的几何示意（不依赖 kernel 计算，稳定） */
function SubjectScene({ subject }: { subject: string }) {
  const color = SUBJECT_COLORS[subject] || '#4a90d9';

  // 学科主题图形：每个学科一个有辨识度的 3D 示意
  if (subject === 'chemistry') {
    // 化学原子/键
    return (
      <group>
        <mesh position={[-1.5, 0, 0]}>
          <sphereGeometry args={[0.7, 32, 32]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[1.5, 0, 0]}>
          <sphereGeometry args={[0.7, 32, 32]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
        <mesh position={[0, 1.4, 0]}>
          <sphereGeometry args={[0.5, 32, 32]} />
          <meshStandardMaterial color="#22c55e" />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.08, 3]} />
          <meshStandardMaterial color="#888" />
        </mesh>
        <gridHelper args={[16, 16, '#333355', '#252540']} />
      </group>
    );
  }
  if (subject === 'biology') {
    // 生物细胞/双螺旋示意
    return (
      <group>
        {[...Array(8)].map((_, i) => (
          <mesh key={i} position={[0, -2.4 + i * 0.7, 0]}>
            <torusGeometry args={[1.2 - (i % 2) * 0.5, 0.12, 16, 32]} />
            <meshStandardMaterial color={i % 2 ? '#dc2626' : '#3b82f6'} />
          </mesh>
        ))}
        <gridHelper args={[16, 16, '#333355', '#252540']} />
      </group>
    );
  }
  if (subject === 'physics') {
    // 物理波/轨道
    return (
      <group>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.6, 32, 32]} />
          <meshStandardMaterial color={color} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[Math.PI / 2 + i * 0.6, 0, 0]}>
            <torusGeometry args={[1.4 + i * 0.5, 0.06, 8, 64]} />
            <meshStandardMaterial color={color} wireframe />
          </mesh>
        ))}
        <gridHelper args={[16, 16, '#333355', '#252540']} />
      </group>
    );
  }
  if (subject === 'geography') {
    // 地理地球/地形
    return (
      <group>
        <mesh>
          <sphereGeometry args={[2, 32, 32]} />
          <meshStandardMaterial color={color} wireframe />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[1.95, 32, 32]} />
          <meshStandardMaterial color="#1e40af" transparent opacity={0.5} />
        </mesh>
        <gridHelper args={[16, 16, '#333355', '#252540']} />
      </group>
    );
  }
  if (subject === 'math') {
    // 数学函数曲线
    const points: [number, number, number][] = [];
    for (let x = -5; x <= 5; x += 0.25) points.push([x, Math.sin(x) * 2, 0]);
    return (
      <group>
        {points.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        ))}
        <gridHelper args={[16, 16, '#333355', '#252540']} />
      </group>
    );
  }
  // 语文/英语/其他：节点结构示意
  const nodes: [number, number, number][] = [
    [0, 2, 0],
    [-2, 0, 0],
    [2, 0, 0],
    [-1, -2, 0],
    [1, -2, 0],
  ];
  return (
    <group>
      {nodes.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.5, 24, 24]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 4]} />
        <meshStandardMaterial color="#888" />
      </mesh>
      <gridHelper args={[16, 16, '#333355', '#252540']} />
    </group>
  );
}

export function Scene3D({ courseware, camera }: Scene3DProps) {
  const { viewMode } = useConsoleStore();
  const isTeachingMode = viewMode === 'teaching';
  const subject: string = courseware?.subject || '';
  const simUnitId: string = courseware?.simUnitId || '';

  // 该课件是否有真实铜匠 HTML 课件（按 simUnitId 匹配 courses/<slug>.html）
  const hasCourse = !!simUnitId && COURSE_IDS.has(simUnitId);

  // 有真实铜匠课件：iframe 加载单文件 Three.js 课件，替换装饰几何
  if (hasCourse) {
    return (
      <iframe
        key={simUnitId}
        src={`/courses/${simUnitId}.html`}
        title={courseware?.title || simUnitId}
        style={{ width: '100%', height: '100%', border: 'none', background: '#1a1a2e' }}
        allow="fullscreen"
      />
    );
  }

  // 无对应铜匠课件：回退到按学科的主题几何示意
  return (
    <Canvas
      camera={{ position: camera?.position || [0, 5, 10], fov: camera?.fov || 50 }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x1a1a2e, 1);
      }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={['#1a1a2e']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <directionalLight position={[-5, 5, -5]} intensity={0.5} />

      {/* 教师主控台 3D 预览：按学科渲染主题几何示意 */}
      <SubjectScene subject={subject} />

      <OrbitControls
        enablePan={isTeachingMode}
        enableZoom={isTeachingMode}
        enableRotate={isTeachingMode}
        makeDefault
      />
    </Canvas>
  );
}
