import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { getToolIconInfo } from '../../utils/toolIcons';

const MAX_TOOLS = 9;

interface Props {
  tools: string[];
  nodeRadius: number;
  color: string;
}

interface ItemProps {
  tool: string;
  targetPos: [number, number, number];
  color: string;
  progressRef: React.MutableRefObject<number>;
  index: number;
  count: number;
}

function ToolItem({ tool, targetPos, color, progressRef, index, count }: ItemProps) {
  const lineRef = useRef<THREE.Line | null>(null);
  const htmlRef = useRef<HTMLDivElement | null>(null);
  const iconInfo = useMemo(() => getToolIconInfo(tool), [tool]);

  const endVec = useMemo(() => new THREE.Vector3(...targetPos), [targetPos]);

  const posArray = useMemo(() => new Float32Array([0, 0, 0, 0, 0, 0]), []);
  const posAttr = useMemo(
    () => new THREE.BufferAttribute(posArray, 3),
    [posArray],
  );
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', posAttr);
    return g;
  }, [posAttr]);

  const mat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
      }),
    [color],
  );

  const lineObject = useMemo(() => new THREE.Line(geo, mat), [geo, mat]);

  // stagger: each tool starts slightly after the previous
  const delay = (index / count) * 0.35;

  useFrame(() => {
    const raw = progressRef.current;

    // Line grows from center during 0→1 (with per-item delay)
    const lineP = Math.max(0, Math.min(1, (raw - delay) * 2.2));
    posArray[3] = endVec.x * lineP;
    posArray[4] = endVec.y * lineP;
    posArray[5] = endVec.z * lineP;
    posAttr.needsUpdate = true;

    // Icon bubble fades in after line is ~65% done
    const iconStart = delay + 0.28;
    const iconP = Math.max(0, Math.min(1, (raw - iconStart) * 3.5));
    if (htmlRef.current) {
      htmlRef.current.style.opacity = String(iconP);
      htmlRef.current.style.transform = `scale(${0.3 + iconP * 0.7})`;
    }
  });

  const iconSize = 26;
  const initials = tool.replace(/[^A-Z0-9]/gi, '').slice(0, 2).toUpperCase();

  return (
    <group>
      <primitive object={lineObject} renderOrder={4} />
      <Html
        position={targetPos}
        center
        distanceFactor={9}
        style={{ pointerEvents: 'none' }}
        zIndexRange={[10, 20]}
      >
        <div
          ref={htmlRef}
          title={tool}
          style={{
            opacity: 0,
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'rgba(4, 8, 24, 0.88)',
            border: `1.5px solid ${color}99`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 12px ${color}55, inset 0 0 8px rgba(0,0,0,0.5)`,
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          {iconInfo?.url ? (
            <img
              src={iconInfo.url}
              width={iconSize}
              height={iconSize}
              alt={tool}
              style={{
                width: iconSize,
                height: iconSize,
                objectFit: 'contain',
                filter: 'brightness(1.15) saturate(1.1)',
                display: 'block',
              }}
              onError={(e) => {
                const img = e.currentTarget;
                img.style.display = 'none';
                const span = img.parentElement?.querySelector('.fallback-text') as HTMLElement | null;
                if (span) span.style.display = 'block';
              }}
            />
          ) : null}
          <span
            className="fallback-text"
            style={{
              display: iconInfo?.url ? 'none' : 'block',
              color: color,
              fontSize: 9,
              fontWeight: 700,
              fontFamily: 'monospace',
              letterSpacing: '0.02em',
              textAlign: 'center',
            }}
          >
            {initials}
          </span>
        </div>
      </Html>
    </group>
  );
}

export function ToolOrbit({ tools, nodeRadius, color }: Props) {
  const progressRef = useRef(0);

  // Reset animation each time this mounts (hover starts)
  useEffect(() => {
    progressRef.current = 0;
  }, []);

  useFrame((_, delta) => {
    progressRef.current = Math.min(1, progressRef.current + delta * 2.0);
  });

  const count = Math.min(tools.length, MAX_TOOLS);
  // Place icons on a small sphere centred on the node
  const orbitR = nodeRadius * 5.5 + 1.1;

  const positions = useMemo<[number, number, number][]>(() => {
    const pts: [number, number, number][] = [];
    // Fibonacci lattice for even spherical distribution
    const golden = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < count; i++) {
      const theta = 2 * Math.PI * (i / golden);
      const phi = Math.acos(1 - 2 * (i + 0.5) / count);
      pts.push([
        orbitR * Math.sin(phi) * Math.cos(theta),
        orbitR * Math.sin(phi) * Math.sin(theta),
        orbitR * Math.cos(phi),
      ]);
    }
    return pts;
  }, [count, orbitR]);

  if (count === 0) return null;

  return (
    <group>
      {positions.map((pos, i) => (
        <ToolItem
          key={tools[i]}
          tool={tools[i]}
          targetPos={pos}
          color={color}
          progressRef={progressRef}
          index={i}
          count={count}
        />
      ))}
    </group>
  );
}
