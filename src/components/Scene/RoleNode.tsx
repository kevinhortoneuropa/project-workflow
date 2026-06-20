import { useRef, useCallback, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import type { ProcessedRole } from '../../data/types';
import { DEPARTMENT_COLORS } from '../../utils/colors';
import { useStore } from '../../store/useStore';
import { EDGES } from '../../data/edges';
import { ToolOrbit } from './ToolOrbit';

// ── Fresnel shaders ────────────────────────────────────────────────────────
// Same math as BackdropSphere; lower exponent = wider ring for small spheres
const NODE_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vNormal    = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir   = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const NODE_FRAG = /* glsl */ `
  uniform vec3  uColor;
  uniform float uGlow;   // 0 = invisible, 1+ = bright
  uniform float uOpacity;
  varying vec3  vNormal;
  varying vec3  vViewDir;
  void main() {
    vec3  v       = normalize(vViewDir);
    float fresnel = 1.0 - abs(dot(vNormal, v));
    fresnel = pow(fresnel, 1.8);            // wider ring than the big sphere
    float alpha   = fresnel * uOpacity;
    vec3  col     = uColor * (0.25 + uGlow * 1.1);
    gl_FragColor  = vec4(col, alpha);
  }
`;

interface Props {
  role: ProcessedRole;
}

export function RoleNode({ role }: Props) {
  const meshRef    = useRef<THREE.Mesh>(null);
  const pulsePhase = useRef(Math.random() * Math.PI * 2);
  const tempPos    = useMemo(() => new THREE.Vector3(), []);

  const {
    selectedNodeId,
    hoveredNodeId,
    selectedEdgeId,
    simulationHighlightNodes,
    simulationActive,
    showLabels,
    selectNode,
    selectEdge,
    hoverNode,
  } = useStore();

  const baseColor = DEPARTMENT_COLORS[role.department];

  const connectedToHovered = useMemo(() => {
    const activeId = hoveredNodeId ?? selectedNodeId;
    if (!activeId || activeId === role.id) return false;
    return EDGES.some(
      (e) =>
        (e.source === activeId && e.target === role.id) ||
        (e.target === activeId && e.source === role.id),
    );
  }, [hoveredNodeId, selectedNodeId, role.id]);

  const isSelected        = selectedNodeId === role.id;
  const isHovered         = hoveredNodeId  === role.id;
  const isSimHighlight    = simulationActive && simulationHighlightNodes.includes(role.id);
  const isCurrentSimStep  =
    simulationActive &&
    simulationHighlightNodes.length > 0 &&
    simulationHighlightNodes[simulationHighlightNodes.length - 1] === role.id;

  const activeSelection = !!selectedNodeId || !!hoveredNodeId || !!selectedEdgeId;
  const isDimmed =
    !simulationActive && activeSelection && !isSelected && !isHovered && !connectedToHovered;
  const isSimDimmed = simulationActive && !isSimHighlight;
  const isActive    = isSelected || isHovered || isCurrentSimStep;

  // ── Fresnel shader material — one per node instance ──────────────────────
  const fresnelMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor:   { value: new THREE.Color(baseColor) },
        uGlow:    { value: 0.4 },
        uOpacity: { value: 1.0 },
      },
      vertexShader:   NODE_VERT,
      fragmentShader: NODE_FRAG,
      transparent: true,
      side:        THREE.DoubleSide,
      depthWrite:  false,
    });
  }, [baseColor]);

  // ── Per-render state refs (avoids stale closures in useFrame) ────────────
  const baseGlowRef    = useRef(0.4);
  const baseOpacityRef = useRef(1.0);
  const isActiveRef    = useRef(false);
  const isSelectedRef  = useRef(false);

  baseGlowRef.current = isActive
    ? 1.8
    : isSimHighlight
    ? 1.2
    : connectedToHovered
    ? 0.9
    : isDimmed || isSimDimmed
    ? 0.0
    : 0.4;

  baseOpacityRef.current = isDimmed || isSimDimmed ? 0.0 : 1.0;
  isActiveRef.current    = isActive;
  isSelectedRef.current  = isSelected;

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    // Depth fade — nodes on far side of globe are dimmer
    meshRef.current.getWorldPosition(tempPos);
    const rawFade   = (tempPos.z + 5.5) / 11.0;
    const depthFade = Math.max(0, Math.min(1, rawFade)) ** 1.4;

    // Pulse
    const pulseSpeed = isSelectedRef.current ? 3.5 : isActiveRef.current ? 2.0 : 0.8;
    pulsePhase.current += delta * pulseSpeed;

    let breathe: number;
    if (isSelectedRef.current) {
      breathe = 0.80 + 0.20 * Math.sin(pulsePhase.current);
    } else if (isActiveRef.current) {
      breathe = 1.0;
    } else {
      breathe = 0.75 + 0.25 * Math.sin(pulsePhase.current);
    }

    // Update Fresnel uniforms
    fresnelMat.uniforms.uGlow.value    = baseGlowRef.current * breathe * depthFade;
    fresnelMat.uniforms.uOpacity.value = baseOpacityRef.current * depthFade;
    meshRef.current.visible            = fresnelMat.uniforms.uOpacity.value > 0.005;

    // Scale pop on active
    const targetScale  = isActiveRef.current ? 1.35 : 1.0;
    const currentScale = meshRef.current.scale.x;
    meshRef.current.scale.setScalar(
      currentScale + (targetScale - currentScale) * Math.min(1, delta * 9),
    );
  });

  const onClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (meshRef.current) {
        const worldPos = new THREE.Vector3();
        meshRef.current.getWorldPosition(worldPos);
        selectEdge(null);
        selectNode(role.id, [worldPos.x, worldPos.y, worldPos.z]);
      }
    },
    [role.id, selectNode, selectEdge],
  );

  const onPointerOver = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      hoverNode(role.id);
      document.body.style.cursor = 'pointer';
    },
    [role.id, hoverNode],
  );

  const onPointerOut = useCallback(() => {
    hoverNode(null);
    document.body.style.cursor = 'auto';
  }, [hoverNode]);

  const labelVisible =
    !isDimmed && !isSimDimmed &&
    (isSelected || isHovered || connectedToHovered || isCurrentSimStep ||
    (showLabels && (role.layer >= 3 || isSimHighlight)));

  const [px, py, pz] = role.position;
  const len          = Math.sqrt(px * px + py * py + pz * pz) || 1;
  const labelOffset  = role.nodeRadius * 5.5 + 0.35;
  const lx = (px / len) * labelOffset;
  const ly = (py / len) * labelOffset;
  const lz = (pz / len) * labelOffset;

  const labelFontSize = role.layer === 4 ? 0.20 : role.layer === 3 ? 0.145 : 0.115;
  const nr = role.nodeRadius;

  const textColor = isDimmed || isSimDimmed
    ? '#1e2d3d'
    : isActive
    ? '#ffffff'
    : connectedToHovered
    ? '#d0e8ff'
    : '#90b0cc';

  return (
    <group position={role.position}>
      {/* Tool orbit — grows outward when hovered or clicked/locked */}
      {(isHovered || isSelected) && (
        <ToolOrbit tools={role.tools} nodeRadius={nr} color={baseColor} />
      )}

      {/* Fresnel glow ring — same visual treatment as the outer sphere */}
      <mesh
        ref={meshRef}
        onClick={onClick}
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
        renderOrder={3}
      >
        <sphereGeometry args={[nr, 32, 16]} />
        <primitive object={fresnelMat} />
      </mesh>

      {/* Label */}
      {labelVisible && (
        <Billboard position={[lx, ly, lz]}>
          <Text
            fontSize={labelFontSize}
            color={textColor}
            anchorX="center"
            anchorY="middle"
            maxWidth={2.6}
            outlineWidth={0.018}
            outlineColor="#000010"
            renderOrder={100}
            // @ts-ignore
            material-depthTest={false}
            material-depthWrite={false}
          >
            {role.title}
          </Text>
        </Billboard>
      )}
    </group>
  );
}
