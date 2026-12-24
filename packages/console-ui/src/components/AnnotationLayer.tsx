import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { useConsoleStore } from '../store/consoleStore';

interface AnnotationLayerProps {
  camera: THREE.Camera;
  renderer: THREE.WebGLRenderer;
}

export function AnnotationLayer({ camera, renderer }: AnnotationLayerProps) {
  const { annotations, viewMode } = useConsoleStore();
  const isEditable = viewMode === 'teaching';

  if (!annotations.length) return null;

  return (
    <>
      {annotations.map((ann) => (
        <AnnotationMarker
          key={ann.id}
          annotation={ann}
          camera={camera}
          renderer={renderer}
          editable={isEditable}
        />
      ))}
    </>
  );
}

function AnnotationMarker({
  annotation,
  camera,
  renderer,
  editable,
}: {
  annotation: any;
  camera: THREE.Camera;
  renderer: THREE.WebGLRenderer;
  editable: boolean;
}) {
  const [position, setPosition] = useState<[number, number, number]>([0, 0, 0]);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const vector = new THREE.Vector3(...annotation.position);
    vector.project(camera);

    const x = (vector.x * 0.5 + 0.5) * renderer.domElement.clientWidth;
    const y = (-vector.y * 0.5 + 0.5) * renderer.domElement.clientHeight;

    setPosition([x, y, vector.z]);
    setVisible(vector.z < 1);
  }, [annotation.position, camera, renderer]);

  if (!visible) return null;

  const style: React.CSSProperties = {
    position: 'absolute',
    left: position[0],
    top: position[1],
    transform: 'translate(-50%, -50%)',
    pointerEvents: editable ? 'auto' : 'none',
    zIndex: 100,
  };

  return (
    <div style={style}>
      {annotation.type === 'point' && (
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: '50%',
            background: annotation.style?.color || '#22d3ee',
            border: '2px solid white',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            opacity: annotation.style?.opacity ?? 1,
          }}
        />
      )}
      {annotation.type === 'text' && annotation.content && (
        <div
          style={{
            padding: '4px 8px',
            background: 'rgba(0,0,0,0.7)',
            color: 'white',
            borderRadius: 4,
            fontSize: 12,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {annotation.content}
        </div>
      )}
    </div>
  );
}
