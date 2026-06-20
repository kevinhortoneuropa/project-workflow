import { DEPARTMENT_COLORS, DEPARTMENT_LABELS, LEVEL_LABELS, EDGE_COLORS, EDGE_LABELS, LAYER_LABELS } from '../../utils/colors';
import { useStore } from '../../store/useStore';
import type { Department, RelationshipType, Layer } from '../../data/types';

const DEPARTMENTS: Department[] = [
  'frontend', 'backend', 'fullstack', 'qa', 'devops', 'data', 'ai',
  'product', 'design', 'architecture', 'management', 'security',
];

const EDGE_TYPES: RelationshipType[] = [
  'delivers-to', 'collaborates', 'reviews', 'triggers', 'depends-on',
  'notifies', 'escalates-to', 'reports-to',
];

const LAYERS: Layer[] = [1, 2, 3, 4];

export function Legend() {
  const { showLegend, toggleLegend } = useStore();

  if (!showLegend) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h3 style={styles.title}>Legend</h3>
          <button onClick={toggleLegend} style={styles.close}>✕</button>
        </div>

        <div style={styles.body}>
          <Section title="Node Colour — Department">
            <div style={styles.grid}>
              {DEPARTMENTS.map((d) => (
                <div key={d} style={styles.dotRow}>
                  <div style={{ ...styles.dot, background: DEPARTMENT_COLORS[d] }} />
                  <span style={styles.dotLabel}>{DEPARTMENT_LABELS[d]}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Edge Colour — Relationship">
            {EDGE_TYPES.map((et) => (
              <div key={et} style={styles.lineRow}>
                <div style={{ ...styles.line, background: EDGE_COLORS[et] }} />
                <span style={styles.dotLabel}>{EDGE_LABELS[et]}</span>
              </div>
            ))}
          </Section>

          <Section title="Globe Layer — Seniority">
            {LAYERS.map((layer) => (
              <div key={layer} style={styles.dotRow}>
                <div style={{
                  ...styles.layerDot,
                  width: 6 + layer * 3,
                  height: 6 + layer * 3,
                  opacity: 0.4 + layer * 0.15,
                }} />
                <span style={styles.dotLabel}>
                  Layer {layer} — {LAYER_LABELS[layer]} ({layer === 1 ? 'Outer' : layer === 4 ? 'Core' : `Middle ${layer - 1}`})
                </span>
              </div>
            ))}
          </Section>

          <Section title="Node Size">
            <p style={styles.note}>Larger nodes = deeper in the organisation. Core (layer 4) nodes are biggest.</p>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <h4 style={styles.sectionTitle}>{title}</h4>
      {children}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    zIndex: 150,
  },
  card: {
    background: '#10101a',
    border: '1px solid #2a2a3a',
    borderRadius: 10,
    width: 260,
    boxShadow: '0 8px 32px #00000088',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    maxHeight: '70vh',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    borderBottom: '1px solid #2a2a3a',
    flexShrink: 0,
  },
  title: {
    margin: 0,
    fontSize: 13,
    fontWeight: 700,
    color: '#e8e8f0',
  },
  close: {
    background: 'none',
    border: '1px solid #2a2a3a',
    color: '#8888a0',
    cursor: 'pointer',
    borderRadius: 4,
    padding: '1px 6px',
    fontSize: 10,
  },
  body: {
    padding: 16,
    overflowY: 'auto',
  },
  sectionTitle: {
    margin: '0 0 8px',
    fontSize: 9,
    fontWeight: 700,
    color: '#555566',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '4px 8px',
  },
  dotRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    flexShrink: 0,
  },
  layerDot: {
    borderRadius: '50%',
    background: '#e8e8f0',
    flexShrink: 0,
  },
  dotLabel: {
    fontSize: 10,
    color: '#a0a0b0',
  },
  lineRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  line: {
    width: 20,
    height: 2,
    borderRadius: 1,
    flexShrink: 0,
  },
  note: {
    fontSize: 11,
    color: '#8888a0',
    margin: 0,
    lineHeight: 1.5,
  },
};
