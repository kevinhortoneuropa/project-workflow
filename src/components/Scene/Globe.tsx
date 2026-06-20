import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ROLES } from '../../data/roles';
import { EDGES } from '../../data/edges';
import { computeRolePositions } from '../../utils/sphereLayout';
import { useStore } from '../../store/useStore';
import { BackdropSphere } from './BackdropSphere';
import { RoleNode } from './RoleNode';
import { EdgeLine } from './EdgeLine';

export function Globe() {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const cameraTargetPos = useRef<THREE.Vector3 | null>(null);
  const cameraTargetLook = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));

  const {
    selectedNodeId,
    hoveredNodeId,
    selectedNodeWorldPos,
    simulationActive,
    activeDepartments,
    activeLevels,
    searchQuery,
    autoRotate,
  } = useStore();

  const allProcessedRoles = useMemo(() => computeRolePositions(ROLES), []);

  const positionMap = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    allProcessedRoles.forEach((r) => map.set(r.id, r.position));
    return map;
  }, [allProcessedRoles]);

  // Filtered roles for rendering (nodes are always rendered but dimmed)
  const filteredRoleIds = useMemo(() => {
    const ids = new Set<string>();
    const q = searchQuery.toLowerCase();
    for (const r of allProcessedRoles) {
      const deptMatch = activeDepartments.length === 0 || activeDepartments.includes(r.department);
      const levelMatch = activeLevels.length === 0 || activeLevels.includes(r.level);
      const searchMatch = !q || r.title.toLowerCase().includes(q) || r.department.toLowerCase().includes(q);
      if (deptMatch && levelMatch && searchMatch) ids.add(r.id);
    }
    return ids;
  }, [allProcessedRoles, activeDepartments, activeLevels, searchQuery]);

  // Camera targeting when a node is selected
  useEffect(() => {
    if (selectedNodeWorldPos) {
      const nodePos = new THREE.Vector3(...selectedNodeWorldPos);
      const radial = nodePos.clone().normalize();

      // Elevate camera off the direct radial line so outer-layer nodes in the
      // same angular direction don't visually overlap the selected inner node.
      const refUp = Math.abs(radial.y) > 0.9
        ? new THREE.Vector3(0, 0, 1)
        : new THREE.Vector3(0, 1, 0);
      const side = new THREE.Vector3().crossVectors(radial, refUp).normalize();
      const camUp = new THREE.Vector3().crossVectors(side, radial).normalize();

      const dist = 8;
      const cameraPos = radial.clone()
        .multiplyScalar(nodePos.length() + dist)
        .addScaledVector(camUp, 2.0);

      cameraTargetPos.current = cameraPos;
      cameraTargetLook.current = nodePos.clone();
    } else {
      cameraTargetPos.current = null;
    }
  }, [selectedNodeWorldPos]);

  // Reset camera when deselected
  useEffect(() => {
    if (!selectedNodeId) {
      cameraTargetPos.current = null;
    }
  }, [selectedNodeId]);

  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const rotationSpeed = useRef(0);

  useFrame((_, delta) => {
    const isInteracting = !!hoveredNodeId || !!selectedNodeId || simulationActive;
    const targetSpeed = (!autoRotate || isInteracting) ? 0 : 0.12;
    rotationSpeed.current += (targetSpeed - rotationSpeed.current) * Math.min(1, delta * 2);

    if (groupRef.current) {
      groupRef.current.rotation.y -= rotationSpeed.current * delta;
    }

    // Camera lerp to target
    if (cameraTargetPos.current) {
      tmpVec.copy(camera.position);
      camera.position.lerp(cameraTargetPos.current, delta * 3);
      camera.lookAt(cameraTargetLook.current);
    }
  });

  const hasFilters = activeDepartments.length > 0 || activeLevels.length > 0 || searchQuery.length > 0;

  return (
    <group ref={groupRef}>
      {/* Solid globe backdrop — replaces the old wireframe layer shells */}
      <BackdropSphere />

      {/* Edges — render below nodes */}
      {EDGES.map((edge) => (
        <EdgeLine
          key={edge.id}
          edge={edge}
          positionMap={positionMap}
        />
      ))}

      {/* Role nodes */}
      {allProcessedRoles.map((role) => {
        const isFiltered = hasFilters && !filteredRoleIds.has(role.id);
        if (isFiltered) return null;
        return <RoleNode key={role.id} role={role} />;
      })}

      {/* Dim core glow — just a hint of warmth at the center */}
      <pointLight position={[0, 0, 0]} intensity={1.5} color="#4466ff" distance={3} decay={2} />
    </group>
  );
}
