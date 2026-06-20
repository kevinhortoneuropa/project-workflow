import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

const SPHERE_R = 5.5;

// Fresnel vertex shader — computes view-space normal and view direction
const VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vNormal    = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir   = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

// Fresnel fragment shader — bright at silhouette, transparent at face centre
const FRAG = /* glsl */ `
  uniform vec3  uColor;
  uniform float uOpacity;
  varying vec3  vNormal;
  varying vec3  vViewDir;
  void main() {
    vec3  viewDir = normalize(vViewDir);
    float fresnel = 1.0 - abs(dot(vNormal, viewDir));
    fresnel = pow(fresnel, 2.2);
    gl_FragColor  = vec4(uColor, fresnel * uOpacity);
  }
`;

// Fibonacci-sphere particle positions — rotationally symmetric
function makeParticlePositions(count: number, r: number): Float32Array {
  const arr = new Float32Array(count * 3);
  const golden = (1 + Math.sqrt(5)) / 2;
  for (let i = 0; i < count; i++) {
    const theta = 2 * Math.PI * (i / golden);
    const phi   = Math.acos(1 - 2 * (i + 0.5) / count);
    const jitter = r + (Math.random() - 0.5) * 0.3;
    arr[i * 3]     = jitter * Math.sin(phi) * Math.cos(theta);
    arr[i * 3 + 1] = jitter * Math.sin(phi) * Math.sin(theta);
    arr[i * 3 + 2] = jitter * Math.cos(phi);
  }
  return arr;
}

export function BackdropSphere() {
  const { camera } = useThree();
  const fresnelMeshRef  = useRef<THREE.Mesh>(null);
  const wireframeMeshRef = useRef<THREE.Mesh>(null);
  const particleRef     = useRef<THREE.Points>(null);
  const phaseRef        = useRef(0);
  const interactingRef  = useRef(false);

  // Sync interacting state each frame (avoids stale closure)
  const { hoveredNodeId, selectedNodeId } = useStore();
  interactingRef.current = !!hoveredNodeId || !!selectedNodeId;

  // ── Clip plane — clips the camera-facing hemisphere when interacting ──────
  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 100), []);

  // ── Fresnel glow material ─────────────────────────────────────────────────
  const fresnelMat = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uColor:   { value: new THREE.Color('#00aaff') },
        uOpacity: { value: 0.9 },
      },
      vertexShader:   VERT,
      fragmentShader: FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      clippingPlanes: [clipPlane],
    });
    return mat;
  }, [clipPlane]);

  // ── Wireframe lattice material ────────────────────────────────────────────
  const wireframeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1a6fff',
        emissive: '#0044dd',
        emissiveIntensity: 0.55,
        wireframe: true,
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
        clippingPlanes: [clipPlane],
      }),
    [clipPlane],
  );

  // ── Inner haze (BackSide) — creates subtle frosted-glass look ────────────
  const hazeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#001030',
        emissive: '#002060',
        emissiveIntensity: 0.1,
        transparent: true,
        opacity: 0.10,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [],
  );

  // ── Surface particles ─────────────────────────────────────────────────────
  const PARTICLE_COUNT = 280;
  const particlePositions = useMemo(
    () => makeParticlePositions(PARTICLE_COUNT, SPHERE_R),
    [],
  );
  const particleGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    return g;
  }, [particlePositions]);
  const particleMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#44aaff',
        size: 0.045,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        sizeAttenuation: true,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  // ── Per-frame updates ─────────────────────────────────────────────────────
  useFrame((_, delta) => {
    phaseRef.current += delta * 0.4;

    // Clip plane: show back hemisphere only when interacting
    if (interactingRef.current) {
      // Normal points from sphere toward camera → clips front hemisphere
      const camDir = camera.position.clone().normalize().negate();
      clipPlane.normal.copy(camDir);
      clipPlane.constant = 0;
    } else {
      clipPlane.constant = 100; // effectively disabled (no clipping)
    }

    // Pulsing opacity on Fresnel sphere
    if (fresnelMat.uniforms) {
      const pulse = 0.82 + 0.18 * Math.sin(phaseRef.current * 1.3);
      fresnelMat.uniforms.uOpacity.value = interactingRef.current
        ? pulse * 0.5   // dim when viewing inside
        : pulse * 0.9;
    }

    // Gentle particle twinkle via point size
    if (particleRef.current) {
      const twinkle = 0.038 + 0.012 * Math.abs(Math.sin(phaseRef.current * 2.1));
      (particleRef.current.material as THREE.PointsMaterial).size = twinkle;
    }
  });

  return (
    <group>
      {/* Fresnel glow shell — the bright ring-at-edge effect */}
      <mesh ref={fresnelMeshRef} renderOrder={-2} raycast={() => null}>
        <sphereGeometry args={[SPHERE_R, 48, 24]} />
        <primitive object={fresnelMat} />
      </mesh>

      {/* Icosahedron wireframe lattice on top */}
      <mesh ref={wireframeMeshRef} renderOrder={-3} raycast={() => null}>
        <icosahedronGeometry args={[SPHERE_R, 3]} />
        <primitive object={wireframeMat} />
      </mesh>

      {/* Inner haze — creates faint frosted-interior feel */}
      <mesh renderOrder={-4} raycast={() => null}>
        <sphereGeometry args={[SPHERE_R * 0.97, 24, 12]} />
        <primitive object={hazeMat} />
      </mesh>

      {/* Surface particles — radially symmetric, look same from any rotation */}
      <points ref={particleRef} renderOrder={-1} raycast={() => null}>
        <primitive object={particleGeo} attach="geometry" />
        <primitive object={particleMat} attach="material" />
      </points>
    </group>
  );
}
