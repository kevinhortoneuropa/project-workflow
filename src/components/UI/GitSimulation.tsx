import { useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';

export function GitSimulation() {
  const {
    simulationActive,
    simulationStep,
    simulationAutoPlay,
    activeSimulationChain,
    nextSimulationStep,
    prevSimulationStep,
    stopSimulation,
    setSimulationAutoPlay,
  } = useStore();

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (simulationAutoPlay && simulationActive) {
      timerRef.current = setTimeout(() => {
        nextSimulationStep();
      }, 2400);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [simulationAutoPlay, simulationActive, simulationStep, nextSimulationStep]);

  if (!simulationActive) return null;

  const step = activeSimulationChain[simulationStep];
  const total = activeSimulationChain.length;
  const progress = ((simulationStep + 1) / total) * 100;

  return (
    <div style={styles.panel}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.indicator} />
          <span style={styles.headerTitle}>GitHub Push Simulation</span>
        </div>
        <button onClick={stopSimulation} style={styles.stopBtn}>Stop</button>
      </div>

      {/* Progress bar */}
      <div style={styles.progressTrack}>
        <div style={{ ...styles.progressFill, width: `${progress}%` }} />
      </div>

      {/* Step dots */}
      <div style={styles.dotsRow}>
        {activeSimulationChain.map((_, i) => (
          <div
            key={i}
            style={{
              ...styles.dot,
              background: i < simulationStep ? '#10B981'
                : i === simulationStep ? '#3B82F6'
                : '#2a2a3a',
              transform: i === simulationStep ? 'scale(1.4)' : 'scale(1)',
            }}
          />
        ))}
      </div>

      {/* Step content */}
      <div style={styles.stepContent}>
        <div style={styles.stepLabel}>{step.label}</div>
        <p style={styles.stepDesc}>{step.description}</p>
      </div>

      {/* Controls */}
      <div style={styles.controls}>
        <button
          onClick={prevSimulationStep}
          disabled={simulationStep === 0}
          style={{ ...styles.navBtn, opacity: simulationStep === 0 ? 0.3 : 1 }}
        >
          ← Prev
        </button>

        <button
          onClick={() => setSimulationAutoPlay(!simulationAutoPlay)}
          style={{
            ...styles.navBtn,
            background: simulationAutoPlay ? '#1a2a1a' : '#14141e',
            borderColor: simulationAutoPlay ? '#10B981' : '#2a2a3a',
            color: simulationAutoPlay ? '#10B981' : '#8888a0',
          }}
        >
          {simulationAutoPlay ? '⏸ Auto' : '▶ Auto'}
        </button>

        <button
          onClick={nextSimulationStep}
          disabled={simulationStep >= total - 1}
          style={{ ...styles.navBtn, opacity: simulationStep >= total - 1 ? 0.3 : 1 }}
        >
          Next →
        </button>
      </div>

      {/* Chain mini-map */}
      <div style={styles.chainRow}>
        {activeSimulationChain.map((s, i) => (
          <div
            key={s.id}
            style={{
              ...styles.chainNode,
              background: i < simulationStep ? '#0a2a1a'
                : i === simulationStep ? '#0a1a2a'
                : '#0e0e18',
              borderColor: i < simulationStep ? '#10B981'
                : i === simulationStep ? '#3B82F6'
                : '#2a2a3a',
              color: i < simulationStep ? '#10B981'
                : i === simulationStep ? '#3B82F6'
                : '#555566',
            }}
          >
            {i + 1}
          </div>
        ))}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  panel: {
    position: 'absolute',
    bottom: 20,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 420,
    background: '#10101a',
    border: '1px solid #1e3a2a',
    borderRadius: 10,
    boxShadow: '0 8px 32px #00000099, 0 0 24px #10B98122',
    zIndex: 150,
    fontFamily: 'system-ui, -apple-system, sans-serif',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px 8px',
    borderBottom: '1px solid #1e2a1e',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: '#10B981',
    boxShadow: '0 0 8px #10B981',
    animation: 'pulse 1.5s infinite',
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: 700,
    color: '#e8e8f0',
  },
  stopBtn: {
    padding: '3px 10px',
    background: 'none',
    border: '1px solid #EF4444',
    borderRadius: 4,
    color: '#EF4444',
    cursor: 'pointer',
    fontSize: 10,
    fontWeight: 600,
  },
  progressTrack: {
    height: 3,
    background: '#1a2a1a',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #10B981, #3B82F6)',
    transition: 'width 0.4s ease',
  },
  dotsRow: {
    display: 'flex',
    gap: 6,
    padding: '10px 16px 6px',
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    transition: 'all 0.3s',
  },
  stepContent: {
    padding: '8px 16px 10px',
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: '#3B82F6',
    marginBottom: 4,
  },
  stepDesc: {
    margin: 0,
    fontSize: 12,
    color: '#a0a0b0',
    lineHeight: 1.5,
  },
  controls: {
    display: 'flex',
    gap: 8,
    padding: '6px 16px 10px',
  },
  navBtn: {
    flex: 1,
    padding: '7px',
    background: '#14141e',
    border: '1px solid #2a2a3a',
    borderRadius: 6,
    color: '#8888a0',
    cursor: 'pointer',
    fontSize: 11,
    fontWeight: 600,
  },
  chainRow: {
    display: 'flex',
    gap: 4,
    padding: '0 16px 12px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  chainNode: {
    width: 22,
    height: 22,
    borderRadius: 4,
    border: '1px solid transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 9,
    fontWeight: 700,
    transition: 'all 0.3s',
  },
};
