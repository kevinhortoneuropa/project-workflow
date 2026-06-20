import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Globe } from './Globe';
import { useStore } from '../../store/useStore';

// Inner component that wires up zoom actions to camera inside the Canvas context
function ZoomController({ actionsRef }: { actionsRef: React.MutableRefObject<{ zoomIn: () => void; zoomOut: () => void }> }) {
  const { camera } = useThree();
  actionsRef.current = {
    zoomIn: () => {
      const len = camera.position.length();
      const next = Math.max(2, len * 0.8);
      camera.position.normalize().multiplyScalar(next);
    },
    zoomOut: () => {
      const len = camera.position.length();
      const next = Math.min(20, len * 1.25);
      camera.position.normalize().multiplyScalar(next);
    },
  };
  return null;
}

export function GlobeScene() {
  const { selectNode, selectEdge, hoverNode, autoRotate, toggleAutoRotate } = useStore();
  const cameraActionsRef = useRef({ zoomIn: () => {}, zoomOut: () => {} });
  // Track drag distance so background rotate-release never deselects a node
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const wasDrag = useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
    wasDrag.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointerDownPos.current) return;
    const dx = e.clientX - pointerDownPos.current.x;
    const dy = e.clientY - pointerDownPos.current.y;
    if (Math.sqrt(dx * dx + dy * dy) > 5) wasDrag.current = true;
  };

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
      hoverNode(null);
    };
  }, [hoverNode]);

  return (
    <div
      style={{ width: '100%', height: '100%', position: 'relative' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    >
      <Canvas
        camera={{ position: [0, 2, 14], fov: 55, near: 0.1, far: 100 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false, localClippingEnabled: true }}
        style={{ background: 'transparent' }}
        // onPointerMissed fires ONLY when a click hits no 3D mesh (background click).
        // This is R3F's correct way to detect background clicks — unlike a div onClick,
        // it does NOT fire when clicking a node, so it can't race with selectNode.
        onPointerMissed={() => {
          if (!wasDrag.current) {
            selectNode(null);
            selectEdge(null);
          }
        }}
      >
        <color attach="background" args={['#04030f']} />
        <fog attach="fog" args={['#04030f', 22, 65]} />

        <ambientLight intensity={0.06} color="#080820" />
        <hemisphereLight args={['#0a1040', '#100020', 0.4]} />
        <directionalLight position={[8, 10, 6]} intensity={0.8} color="#88aaff" />
        <directionalLight position={[-6, -4, -8]} intensity={0.3} color="#332244" />

        <Stars radius={50} depth={40} count={3000} factor={3} saturation={0.8} fade speed={0.4} />

        <Suspense fallback={null}>
          <Globe />
        </Suspense>

        <OrbitControls
          enableDamping
          dampingFactor={0.06}
          rotateSpeed={0.6}
          zoomSpeed={0.8}
          minDistance={2}
          maxDistance={20}
          makeDefault
        />

        <ZoomController actionsRef={cameraActionsRef} />
      </Canvas>

      {/* Floating controls overlay */}
      <div style={overlayStyle}>
        {/* Auto-rotate toggle */}
        <button
          style={{ ...btnStyle, minWidth: 110, color: autoRotate ? '#88ccff' : '#667788' }}
          onClick={(e) => { e.stopPropagation(); toggleAutoRotate(); }}
          title={autoRotate ? 'Stop auto-rotation' : 'Resume auto-rotation'}
        >
          {autoRotate ? '⏸ Stop' : '▶ Rotate'}
        </button>

        {/* Zoom controls */}
        <button
          style={{ ...btnStyle, fontSize: 16, fontWeight: 700 }}
          onClick={(e) => { e.stopPropagation(); cameraActionsRef.current.zoomIn(); }}
          title="Zoom in"
        >
          +
        </button>
        <button
          style={{ ...btnStyle, fontSize: 16, fontWeight: 700 }}
          onClick={(e) => { e.stopPropagation(); cameraActionsRef.current.zoomOut(); }}
          title="Zoom out"
        >
          −
        </button>
      </div>
    </div>
  );
}

const overlayStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 14,
  left: 14,
  display: 'flex',
  gap: 6,
  alignItems: 'center',
  pointerEvents: 'auto',
  zIndex: 20,
};

const btnStyle: React.CSSProperties = {
  background: 'rgba(8, 12, 28, 0.80)',
  border: '1px solid rgba(80, 130, 220, 0.28)',
  borderRadius: 7,
  color: '#7799cc',
  fontSize: 12,
  padding: '5px 12px',
  cursor: 'pointer',
  backdropFilter: 'blur(6px)',
  letterSpacing: '0.03em',
  userSelect: 'none',
  transition: 'border-color 0.15s, color 0.15s',
};
