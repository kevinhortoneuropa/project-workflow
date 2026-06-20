import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

const SEGS = 24;

interface WispLineProps {
  start: [number, number, number];
  end: [number, number, number];
  mid: [number, number, number];
  color: string;
  isCurrent?: boolean;
}

export function WispLine({ start, end, mid, color, isCurrent = false }: WispLineProps) {
  const phase = useRef(Math.random() * Math.PI * 20);
  const coreRef = useRef<any>(null);

  const sv = useMemo(() => new THREE.Vector3(...start), [start]);
  const mv = useMemo(() => new THREE.Vector3(...mid), [mid]);
  const ev = useMemo(() => new THREE.Vector3(...end), [end]);

  // Two perpendicular axes relative to the edge direction — used for displacement
  const { p1, p2 } = useMemo(() => {
    const dir = ev.clone().sub(sv).normalize();
    const axis = Math.abs(dir.y) < 0.85 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const a = new THREE.Vector3().crossVectors(dir, axis).normalize();
    const b = new THREE.Vector3().crossVectors(dir, a).normalize();
    return { p1: a, p2: b };
  }, [sv, ev]);

  // Smooth bezier points — static, used for the outer and mid glow layers
  const smoothPts = useMemo((): [number, number, number][] => {
    return Array.from({ length: SEGS + 1 }, (_, i) => {
      const f = i / SEGS;
      const u = 1 - f;
      return [
        u * u * sv.x + 2 * u * f * mv.x + f * f * ev.x,
        u * u * sv.y + 2 * u * f * mv.y + f * f * ev.y,
        u * u * sv.z + 2 * u * f * mv.z + f * f * ev.z,
      ];
    });
  }, [sv, mv, ev]);

  useFrame((_, delta) => {
    if (!coreRef.current?.geometry) return;

    phase.current += delta * (isCurrent ? 11.0 : 6.5);
    const T = phase.current;
    // Amplitude: how far the core can wander from the bezier path
    const amp = isCurrent ? 0.13 : 0.08;

    const flat: number[] = [];

    for (let i = 0; i <= SEGS; i++) {
      const f = i / SEGS;
      const u = 1 - f;
      // Base bezier position
      const bx = u * u * sv.x + 2 * u * f * mv.x + f * f * ev.x;
      const by = u * u * sv.y + 2 * u * f * mv.y + f * f * ev.y;
      const bz = u * u * sv.z + 2 * u * f * mv.z + f * f * ev.z;

      // Envelope: zero at endpoints so the line stays anchored, max at midpoint
      const env = Math.sin(f * Math.PI);

      // Multi-octave noise — low+mid+high frequencies give cartoon jagged character
      const n1 =
        Math.sin(f * 9.1 + T * 3.7) +
        Math.sin(f * 21.3 + T * 8.2) * 0.4 +
        Math.sin(f * 43.7 + T * 2.1) * 0.18;
      const n2 =
        Math.cos(f * 8.4 + T * 3.1) +
        Math.cos(f * 18.6 + T * 6.9) * 0.4 +
        Math.cos(f * 37.2 + T * 2.8) * 0.18;

      const scale = (amp * env) / 1.58; // keep combined noise in [-1,1] range
      flat.push(
        bx + (p1.x * n1 + p2.x * n2) * scale,
        by + (p1.y * n1 + p2.y * n2) * scale,
        bz + (p1.z * n1 + p2.z * n2) * scale,
      );
    }

    // Update only the bright core line each frame; glow layers stay on smooth bezier
    coreRef.current.geometry.setPositions(flat);
  });

  return (
    <group>
      {/* Outer wide halo — smooth bezier path, very transparent, colored */}
      <Line
        points={smoothPts}
        color={color}
        lineWidth={isCurrent ? 24 : 16}
        transparent
        opacity={0.05}
        depthWrite={false}
        renderOrder={7}
      />
      {/* Mid glow — smooth bezier, semi-transparent, colored */}
      <Line
        points={smoothPts}
        color={color}
        lineWidth={isCurrent ? 10 : 6.5}
        transparent
        opacity={isCurrent ? 0.28 : 0.20}
        depthWrite={false}
        renderOrder={8}
      />
      {/* Inner accent glow — smooth bezier, bright white-tinted color */}
      <Line
        points={smoothPts}
        color="#e8f4ff"
        lineWidth={isCurrent ? 4 : 2.8}
        transparent
        opacity={isCurrent ? 0.55 : 0.38}
        depthWrite={false}
        renderOrder={9}
      />
      {/* Core lightning bolt — jagged, animated, pure white */}
      <Line
        ref={coreRef}
        points={smoothPts}
        color="#ffffff"
        lineWidth={isCurrent ? 2.2 : 1.6}
        transparent
        opacity={0.95}
        depthWrite={false}
        renderOrder={10}
      />
    </group>
  );
}
