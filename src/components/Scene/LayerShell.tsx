import { useMemo } from 'react';
import * as THREE from 'three';
import type { Layer } from '../../data/types';
import { LAYER_RADII } from '../../utils/sphereLayout';
import { LAYER_SHELL_CONFIGS } from '../../utils/colors';

interface Props {
  layer: Layer;
}

export function LayerShell({ layer }: Props) {
  const config = LAYER_SHELL_CONFIGS[layer];
  const radius = LAYER_RADII[layer];
  const r = radius + 0.25;

  // Wireframe grid sphere — the structural lattice
  const wireframeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: config.emissiveColor,
        emissive: config.emissiveColor,
        emissiveIntensity: 2.0,
        wireframe: true,
        transparent: true,
        opacity: config.opacity,
        depthWrite: false,
      }),
    [config.emissiveColor, config.opacity],
  );

  // Soft volumetric glow just inside the shell
  const innerGlowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: config.emissiveColor,
        emissive: config.emissiveColor,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: config.opacity * 0.10,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [config.emissiveColor, config.opacity],
  );

  // Thin outer atmosphere haze
  const outerHazeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: config.emissiveColor,
        emissive: config.emissiveColor,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: config.opacity * 0.05,
        side: THREE.FrontSide,
        depthWrite: false,
      }),
    [config.emissiveColor, config.opacity],
  );

  return (
    <group>
      {/* Wireframe lattice — 16×8 gives a clean globe-grid look */}
      <mesh renderOrder={-1} raycast={() => null}>
        <sphereGeometry args={[r, 16, 8]} />
        <primitive object={wireframeMat} />
      </mesh>
      {/* Inner glow backface */}
      <mesh renderOrder={-2} raycast={() => null}>
        <sphereGeometry args={[r * 0.99, 8, 4]} />
        <primitive object={innerGlowMat} />
      </mesh>
      {/* Outer haze frontface */}
      <mesh renderOrder={-3} raycast={() => null}>
        <sphereGeometry args={[r * 1.01, 8, 4]} />
        <primitive object={outerHazeMat} />
      </mesh>
    </group>
  );
}
