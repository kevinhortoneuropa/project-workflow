import { create } from 'zustand';
import type { Department, Level } from '../data/types';
import type { SimulationStep } from '../data/types';
import { FRONTEND_PUSH_SIMULATION } from '../data/simulation';

interface StoreState {
  // Selection
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  hoveredNodeId: string | null;
  hoveredEdgeId: string | null;
  selectedNodeWorldPos: [number, number, number] | null;

  // Filters
  activeDepartments: Department[];
  activeLevels: Level[];
  searchQuery: string;

  // UI toggles
  showLegend: boolean;
  showLabels: boolean;
  autoRotate: boolean;

  // Simulation
  simulationActive: boolean;
  simulationStep: number;
  simulationAutoPlay: boolean;
  simulationHighlightNodes: string[];
  simulationHighlightEdges: string[];
  activeSimulationChain: SimulationStep[];

  // Actions — selection
  selectNode: (id: string | null, worldPos?: [number, number, number]) => void;
  selectEdge: (id: string | null) => void;
  hoverNode: (id: string | null) => void;
  hoverEdge: (id: string | null) => void;

  // Actions — filters
  toggleDepartment: (dept: Department) => void;
  toggleLevel: (level: Level) => void;
  setSearch: (query: string) => void;
  clearFilters: () => void;

  // Actions — ui
  toggleLegend: () => void;
  toggleLabels: () => void;
  toggleAutoRotate: () => void;

  // Actions — simulation
  startSimulation: (chain?: SimulationStep[]) => void;
  stopSimulation: () => void;
  nextSimulationStep: () => void;
  prevSimulationStep: () => void;
  setSimulationAutoPlay: (v: boolean) => void;
}

export const useStore = create<StoreState>((set, get) => ({
  selectedNodeId: null,
  selectedEdgeId: null,
  hoveredNodeId: null,
  hoveredEdgeId: null,
  selectedNodeWorldPos: null,

  activeDepartments: [],
  activeLevels: [],
  searchQuery: '',

  showLegend: false,
  showLabels: true,
  autoRotate: true,

  simulationActive: false,
  simulationStep: 0,
  simulationAutoPlay: false,
  simulationHighlightNodes: [],
  simulationHighlightEdges: [],
  activeSimulationChain: FRONTEND_PUSH_SIMULATION,

  selectNode: (id, worldPos) =>
    set({
      selectedNodeId: id,
      selectedEdgeId: null,
      selectedNodeWorldPos: worldPos ?? null,
    }),

  selectEdge: (id) =>
    set({ selectedEdgeId: id, selectedNodeId: null }),

  hoverNode: (id) => set({ hoveredNodeId: id }),
  hoverEdge: (id) => set({ hoveredEdgeId: id }),

  toggleDepartment: (dept) =>
    set((s) => ({
      activeDepartments: s.activeDepartments.includes(dept)
        ? s.activeDepartments.filter((d) => d !== dept)
        : [...s.activeDepartments, dept],
    })),

  toggleLevel: (level) =>
    set((s) => ({
      activeLevels: s.activeLevels.includes(level)
        ? s.activeLevels.filter((l) => l !== level)
        : [...s.activeLevels, level],
    })),

  setSearch: (query) => set({ searchQuery: query }),
  clearFilters: () =>
    set({ activeDepartments: [], activeLevels: [], searchQuery: '' }),

  toggleLegend: () => set((s) => ({ showLegend: !s.showLegend })),
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleAutoRotate: () => set((s) => ({ autoRotate: !s.autoRotate })),

  startSimulation: (chain) => {
    const activeChain = chain ?? FRONTEND_PUSH_SIMULATION;
    const step = activeChain[0];
    set({
      simulationActive: true,
      simulationStep: 0,
      activeSimulationChain: activeChain,
      selectedNodeId: null,
      selectedEdgeId: null,
      simulationHighlightNodes: [step.nodeId],
      simulationHighlightEdges: step.edgeId ? [step.edgeId] : [],
    });
  },

  stopSimulation: () =>
    set({
      simulationActive: false,
      simulationStep: 0,
      simulationHighlightNodes: [],
      simulationHighlightEdges: [],
      simulationAutoPlay: false,
    }),

  nextSimulationStep: () => {
    const { simulationStep, activeSimulationChain } = get();
    const nextIdx = simulationStep + 1;
    if (nextIdx >= activeSimulationChain.length) {
      set({ simulationActive: false, simulationAutoPlay: false, simulationHighlightNodes: [], simulationHighlightEdges: [] });
      return;
    }
    const allNodes = activeSimulationChain.slice(0, nextIdx + 1).map((s) => s.nodeId);
    const allEdges = activeSimulationChain.slice(0, nextIdx + 1)
      .map((s) => s.edgeId)
      .filter(Boolean) as string[];
    set({
      simulationStep: nextIdx,
      simulationHighlightNodes: allNodes,
      simulationHighlightEdges: allEdges,
    });
  },

  prevSimulationStep: () => {
    const { simulationStep, activeSimulationChain } = get();
    if (simulationStep === 0) return;
    const prevIdx = simulationStep - 1;
    const allNodes = activeSimulationChain.slice(0, prevIdx + 1).map((s) => s.nodeId);
    const allEdges = activeSimulationChain.slice(0, prevIdx + 1)
      .map((s) => s.edgeId)
      .filter(Boolean) as string[];
    set({
      simulationStep: prevIdx,
      simulationHighlightNodes: allNodes,
      simulationHighlightEdges: allEdges,
    });
  },

  setSimulationAutoPlay: (v) => set({ simulationAutoPlay: v }),
}));
