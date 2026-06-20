import type { Layer, ProcessedRole, Role } from '../data/types';

export const LAYER_RADII: Record<Layer, number> = {
  1: 5.0,
  2: 3.3,
  3: 2.0,
  4: 0.7,
};

export const LAYER_NODE_RADII: Record<Layer, number> = {
  1: 0.10,
  2: 0.13,
  3: 0.16,
  4: 0.22,
};

/** Fibonacci sphere: evenly distributes `count` points on a unit sphere. */
function fibonacciSpherePoints(count: number): [number, number, number][] {
  if (count === 1) return [[0, 1, 0]];
  const phi = Math.PI * (3 - Math.sqrt(5)); // golden angle
  const points: [number, number, number][] = [];

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = phi * i;
    points.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
  }
  return points;
}

/** Compute 3D positions for all roles, bucketed per layer. */
export function computeRolePositions(roles: Role[]): ProcessedRole[] {
  const byLayer = new Map<Layer, Role[]>();
  for (const role of roles) {
    const bucket = byLayer.get(role.layer) ?? [];
    bucket.push(role);
    byLayer.set(role.layer, bucket);
  }

  const result: ProcessedRole[] = [];
  for (const [layer, layerRoles] of byLayer) {
    const radius = LAYER_RADII[layer];
    const nodeRadius = LAYER_NODE_RADII[layer];
    const unitPoints = fibonacciSpherePoints(layerRoles.length);

    layerRoles.forEach((role, i) => {
      const [x, y, z] = unitPoints[i];
      result.push({
        ...role,
        position: [x * radius, y * radius, z * radius],
        nodeRadius,
      });
    });
  }
  return result;
}
