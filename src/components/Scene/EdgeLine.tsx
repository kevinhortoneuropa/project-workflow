import { useCallback, useMemo } from 'react';
import { QuadraticBezierLine } from '@react-three/drei';
import * as THREE from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import type { Edge } from '../../data/types';
import { EDGE_COLORS } from '../../utils/colors';
import { useStore } from '../../store/useStore';
import { EDGES } from '../../data/edges';
import { WispLine } from './WispLine';

interface Props {
  edge: Edge;
  positionMap: Map<string, [number, number, number]>;
}

export function EdgeLine({ edge, positionMap }: Props) {
  const {
    selectedNodeId,
    hoveredNodeId,
    selectedEdgeId,
    simulationHighlightEdges,
    simulationActive,
    selectEdge,
    hoverEdge,
  } = useStore();

  const start = positionMap.get(edge.source);
  const end = positionMap.get(edge.target);

  const color = EDGE_COLORS[edge.relationshipType];

  const isSelectedEdge = selectedEdgeId === edge.id;
  const activeNodeId = hoveredNodeId ?? selectedNodeId;
  const isConnected = activeNodeId
    ? edge.source === activeNodeId || edge.target === activeNodeId
    : false;

  const isSimHighlight = simulationActive && simulationHighlightEdges.includes(edge.id);
  const isCurrentSimEdge =
    simulationActive &&
    simulationHighlightEdges.length > 0 &&
    simulationHighlightEdges[simulationHighlightEdges.length - 1] === edge.id;

  const simAdjacentHighlight =
    simulationActive &&
    simulationHighlightEdges.some((eid) => {
      const e = EDGES.find((x) => x.id === eid);
      return (
        e &&
        (e.source === edge.source ||
          e.target === edge.target ||
          e.source === edge.target ||
          e.target === edge.source)
      );
    });

  const activeSelection = !!selectedNodeId || !!hoveredNodeId || !!selectedEdgeId;
  const isDimmed = !simulationActive && activeSelection && !isSelectedEdge && !isConnected;
  const isSimDimmed = simulationActive && !isSimHighlight && !simAdjacentHighlight;

  const isFocused = isConnected || isSelectedEdge || isSimHighlight;
  const isCurrentActive = isCurrentSimEdge || isSelectedEdge;

  // Bezier midpoint — arc inside the globe to avoid surface-piercing spears
  const mid = useMemo((): [number, number, number] => {
    if (!start || !end) return [0, 0, 0];
    const s = new THREE.Vector3(...start);
    const e = new THREE.Vector3(...end);
    const m = new THREE.Vector3().addVectors(s, e).multiplyScalar(0.5);
    const outerR = Math.max(s.length(), e.length());
    m.normalize().multiplyScalar(outerR + 0.22);
    return m.toArray() as [number, number, number];
  }, [start, end]);

  const onClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      selectEdge(edge.id);
    },
    [edge.id, selectEdge],
  );

  const onPointerOver = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      hoverEdge(edge.id);
      document.body.style.cursor = 'pointer';
    },
    [edge.id, hoverEdge],
  );

  const onPointerOut = useCallback(() => {
    hoverEdge(null);
    document.body.style.cursor = 'auto';
  }, [hoverEdge]);

  if (!start || !end) return null;

  // Base opacity: subtle gray when not focused, nearly invisible when dimmed
  const baseOpacity = isDimmed || isSimDimmed ? 0.0 : isFocused ? 0.0 : 0.055;

  return (
    <group>
      {/* Thin base line — always present, handles pointer events, no glow */}
      <QuadraticBezierLine
        start={start}
        mid={mid}
        end={end}
        color={isFocused ? color : '#1e2a3a'}
        lineWidth={0.7}
        transparent
        opacity={baseOpacity}
        renderOrder={3}
        onClick={onClick}
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
      />

      {/* Cartoon lightning wisp — only when edge is in focus */}
      {isFocused && (
        <WispLine
          start={start}
          end={end}
          mid={mid}
          color={color}
          isCurrent={isCurrentActive}
        />
      )}
    </group>
  );
}
