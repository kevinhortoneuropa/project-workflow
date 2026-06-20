import { GlobeScene } from './components/Scene/GlobeScene';
import { TopBar } from './components/UI/TopBar';
import { FilterBar } from './components/UI/FilterBar';
import { LeftPanel } from './components/UI/LeftPanel';
import { Legend } from './components/UI/Legend';
import { GitSimulation } from './components/UI/GitSimulation';
import { useStore } from './store/useStore';

export function App() {
  const { selectedNodeId } = useStore();
  const leftOpen = !!selectedNodeId;

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', background: '#080810', overflow: 'hidden' }}>
      {/* Top navigation bar */}
      <TopBar />

      {/* Filter bar */}
      <FilterBar />

      {/* Main content area */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {/* 3D Canvas */}
        <div style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: leftOpen ? 300 : 0,
          right: 0,
          transition: 'left 0.25s ease',
        }}>
          <GlobeScene />
        </div>

        {/* Left panel — overview, tools, reports, behavior */}
        <LeftPanel />

        {/* Bottom legend */}
        <Legend />

        {/* GitHub simulation overlay */}
        <GitSimulation />

        {/* Hint text when nothing selected */}
        {!leftOpen && (
          <div style={hintStyle}>
            Click a node to explore · Hover to see connections · Scroll to zoom
          </div>
        )}
      </div>
    </div>
  );
}

const hintStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 12,
  right: 12,
  fontSize: 10,
  color: '#444455',
  pointerEvents: 'none',
  letterSpacing: '0.05em',
};
