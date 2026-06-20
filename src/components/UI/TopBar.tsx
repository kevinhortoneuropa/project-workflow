import { useStore } from '../../store/useStore';

export function TopBar() {
  const {
    searchQuery,
    setSearch,
    showLegend,
    toggleLegend,
    showLabels,
    toggleLabels,
    startSimulation,
    simulationActive,
    stopSimulation,
  } = useStore();

  return (
    <div style={styles.bar}>
      {/* Logo / Title */}
      <div style={styles.brand}>
        <div style={styles.brandDot} />
        <span style={styles.brandName}>Workflow Globe</span>
        <span style={styles.brandSub}>Project Org Map</span>
      </div>

      {/* Search */}
      <div style={styles.searchWrap}>
        <span style={styles.searchIcon}>⌕</span>
        <input
          type="text"
          placeholder="Search roles…"
          value={searchQuery}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.search}
        />
        {searchQuery && (
          <button onClick={() => setSearch('')} style={styles.clearX}>✕</button>
        )}
      </div>

      {/* Actions */}
      <div style={styles.actions}>
        <button
          onClick={simulationActive ? stopSimulation : () => startSimulation()}
          style={{
            ...styles.btn,
            ...(simulationActive
              ? { background: '#2a1a1a', borderColor: '#EF4444', color: '#EF4444' }
              : { background: '#1a2a1a', borderColor: '#10B981', color: '#10B981' }),
          }}
        >
          {simulationActive ? '⏹ Stop Simulation' : '▶ GitHub Push Sim'}
        </button>

        <button
          onClick={toggleLabels}
          style={{
            ...styles.btn,
            background: showLabels ? '#1a1a2a' : '#0e0e18',
            color: showLabels ? '#e8e8f0' : '#555566',
            borderColor: showLabels ? '#3B82F6' : '#2a2a3a',
          }}
        >
          Labels
        </button>

        <button
          onClick={toggleLegend}
          style={{
            ...styles.btn,
            background: showLegend ? '#1a1a2a' : '#0e0e18',
            color: showLegend ? '#e8e8f0' : '#555566',
            borderColor: showLegend ? '#6366F1' : '#2a2a3a',
          }}
        >
          Legend
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  bar: {
    height: 56,
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    padding: '0 20px',
    background: '#0a0a12',
    borderBottom: '1px solid #1e1e2a',
    flexShrink: 0,
    zIndex: 200,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: '50%',
    background: 'radial-gradient(circle, #ff4040, #7c3aed)',
    boxShadow: '0 0 8px #ff404088',
  },
  brandName: {
    fontSize: 14,
    fontWeight: 700,
    color: '#e8e8f0',
    letterSpacing: '-0.02em',
  },
  brandSub: {
    fontSize: 10,
    color: '#555566',
    fontWeight: 500,
    paddingLeft: 6,
    borderLeft: '1px solid #2a2a3a',
    marginLeft: 2,
  },
  searchWrap: {
    flex: 1,
    position: 'relative',
    maxWidth: 280,
  },
  searchIcon: {
    position: 'absolute',
    left: 10,
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#555566',
    fontSize: 16,
    pointerEvents: 'none',
  },
  search: {
    width: '100%',
    height: 32,
    padding: '0 32px 0 32px',
    background: '#14141e',
    border: '1px solid #2a2a3a',
    borderRadius: 6,
    color: '#e8e8f0',
    fontSize: 12,
    outline: 'none',
    boxSizing: 'border-box',
  },
  clearX: {
    position: 'absolute',
    right: 8,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: '#555566',
    cursor: 'pointer',
    fontSize: 10,
    padding: 2,
  },
  actions: {
    display: 'flex',
    gap: 8,
    marginLeft: 'auto',
  },
  btn: {
    padding: '5px 12px',
    borderRadius: 6,
    border: '1px solid transparent',
    cursor: 'pointer',
    fontSize: 11,
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
};
