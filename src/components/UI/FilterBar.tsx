import { DEPARTMENT_COLORS, DEPARTMENT_LABELS, LEVEL_COLORS, LEVEL_LABELS } from '../../utils/colors';
import { useStore } from '../../store/useStore';
import type { Department, Level } from '../../data/types';

const DEPARTMENTS: Department[] = [
  'frontend', 'backend', 'fullstack', 'qa', 'devops', 'data', 'ai',
  'product', 'design', 'architecture', 'management', 'security',
];

const LEVELS: Level[] = [
  'contributor', 'specialist', 'lead', 'architect', 'management', 'executive',
];

export function FilterBar() {
  const { activeDepartments, activeLevels, toggleDepartment, toggleLevel, clearFilters } = useStore();
  const hasFilters = activeDepartments.length > 0 || activeLevels.length > 0;

  return (
    <div style={styles.container}>
      <div style={styles.group}>
        <span style={styles.label}>Dept</span>
        {DEPARTMENTS.map((dept) => {
          const active = activeDepartments.includes(dept);
          const color = DEPARTMENT_COLORS[dept];
          return (
            <button
              key={dept}
              onClick={() => toggleDepartment(dept)}
              style={{
                ...styles.chip,
                background: active ? color + '33' : '#1a1a28',
                color: active ? color : '#666677',
                borderColor: active ? color + '88' : '#2a2a3a',
              }}
            >
              {DEPARTMENT_LABELS[dept]}
            </button>
          );
        })}
      </div>

      <div style={styles.divider} />

      <div style={styles.group}>
        <span style={styles.label}>Level</span>
        {LEVELS.map((level) => {
          const active = activeLevels.includes(level);
          const color = LEVEL_COLORS[level];
          return (
            <button
              key={level}
              onClick={() => toggleLevel(level)}
              style={{
                ...styles.chip,
                background: active ? color + '33' : '#1a1a28',
                color: active ? color : '#666677',
                borderColor: active ? color + '88' : '#2a2a3a',
              }}
            >
              {LEVEL_LABELS[level]}
            </button>
          );
        })}
      </div>

      {hasFilters && (
        <>
          <div style={styles.divider} />
          <button onClick={clearFilters} style={styles.clearBtn}>
            Clear
          </button>
        </>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 16px',
    background: '#0e0e18',
    borderBottom: '1px solid #1e1e2a',
    overflowX: 'auto',
    flexShrink: 0,
  },
  group: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  label: {
    fontSize: 10,
    color: '#555566',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginRight: 2,
    whiteSpace: 'nowrap',
  },
  chip: {
    padding: '3px 8px',
    borderRadius: 20,
    border: '1px solid transparent',
    cursor: 'pointer',
    fontSize: 10,
    fontWeight: 600,
    whiteSpace: 'nowrap',
    transition: 'all 0.15s',
  },
  divider: {
    width: 1,
    height: 20,
    background: '#2a2a3a',
    flexShrink: 0,
  },
  clearBtn: {
    padding: '3px 10px',
    borderRadius: 4,
    border: '1px solid #EF4444',
    background: 'none',
    color: '#EF4444',
    cursor: 'pointer',
    fontSize: 10,
    fontWeight: 600,
    flexShrink: 0,
  },
};
