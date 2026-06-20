import { useState, useEffect } from 'react';
import { ROLES } from '../../data/roles';
import { EDGES } from '../../data/edges';
import { DEPARTMENT_COLORS, DEPARTMENT_LABELS, LEVEL_COLORS, LEVEL_LABELS, EDGE_COLORS, EDGE_LABELS } from '../../utils/colors';
import { useStore } from '../../store/useStore';
import type { ProcessedRole } from '../../data/types';
import { computeRolePositions } from '../../utils/sphereLayout';
import { getChainForDepartment, getChainLabel } from '../../data/simulation';

const processedRoles: ProcessedRole[] = computeRolePositions(ROLES);
const roleMap = new Map(processedRoles.map((r) => [r.id, r]));
const edgeMap = new Map(EDGES.map((e) => [e.id, e]));

type NodeTab = 'overview' | 'responsibilities' | 'tools' | 'workflow';

export function DetailPanel() {
  const { selectedNodeId, selectedEdgeId, selectNode, selectEdge, startSimulation } = useStore();
  const [activeTab, setActiveTab] = useState<NodeTab>('overview');

  const role = selectedNodeId ? roleMap.get(selectedNodeId) : null;
  const edge = selectedEdgeId ? edgeMap.get(selectedEdgeId) : null;

  const isOpen = !!role || !!edge;

  useEffect(() => {
    if (role) setActiveTab('overview');
  }, [role?.id]);

  if (!isOpen) return null;

  const close = () => {
    selectNode(null);
    selectEdge(null);
  };

  const deptColor = role ? DEPARTMENT_COLORS[role.department] : '#6B7280';
  const levelColor = role ? LEVEL_COLORS[role.level] : '#6B7280';

  return (
    <div style={styles.panel}>
      {/* Header */}
      <div style={styles.header}>
        {role && (
          <>
            <div style={styles.badges}>
              <span style={{ ...styles.badge, background: deptColor + '33', color: deptColor, borderColor: deptColor + '66' }}>
                {DEPARTMENT_LABELS[role.department]}
              </span>
              <span style={{ ...styles.badge, background: levelColor + '22', color: levelColor, borderColor: levelColor + '55' }}>
                {LEVEL_LABELS[role.level]}
              </span>
              <span style={{ ...styles.badge, background: '#1a1a28', color: '#8888a0', borderColor: '#2a2a3a' }}>
                Layer {role.layer}
              </span>
            </div>
            <h2 style={styles.title}>{role.title}</h2>
            <p style={styles.description}>{role.description}</p>
          </>
        )}
        {edge && (
          <>
            <div style={styles.badges}>
              <span style={{
                ...styles.badge,
                background: EDGE_COLORS[edge.relationshipType] + '33',
                color: EDGE_COLORS[edge.relationshipType],
                borderColor: EDGE_COLORS[edge.relationshipType] + '66',
              }}>
                {EDGE_LABELS[edge.relationshipType]}
              </span>
            </div>
            <h2 style={styles.title}>{edge.actionLabel}</h2>
            <div style={styles.edgeFlow}>
              <span style={styles.edgeRole}>{roleMap.get(edge.source)?.title ?? edge.source}</span>
              <span style={styles.arrow}>→</span>
              <span style={styles.edgeRole}>{roleMap.get(edge.target)?.title ?? edge.target}</span>
            </div>
          </>
        )}
        <button onClick={close} style={styles.closeBtn}>✕</button>
      </div>

      {/* Node tabs */}
      {role && (
        <>
          <div style={styles.tabs}>
            {(['overview', 'responsibilities', 'tools', 'workflow'] as NodeTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{ ...styles.tab, ...(activeTab === tab ? styles.tabActive : {}) }}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <div style={styles.content}>
            {activeTab === 'overview' && (
              <div>
                <Section title="KPIs / Success Signals">
                  {role.kpis.map((k) => <Item key={k} text={k} icon="📊" />)}
                </Section>
                <Section title="GitHub / Project Events">
                  {role.githubEvents.map((g) => <Item key={g} text={g} icon="⚡" />)}
                </Section>
                <Section title="Key Risks">
                  {role.risks.map((r) => <Item key={r} text={r} icon="⚠" />)}
                </Section>
                {(() => {
                  // Show simulation for any engineering role that can initiate a chain.
                  // Exclude management, executive, architect, qa, product, design, security.
                  const chain = getChainForDepartment(role.department);
                  const isInitiatorLevel = !['management', 'executive', 'architect'].includes(role.level);
                  if (!chain || !isInitiatorLevel) return null;
                  return (
                    <button
                      onClick={() => startSimulation(chain)}
                      style={styles.simBtn}
                    >
                      {getChainLabel(role.department)}
                    </button>
                  );
                })()}
              </div>
            )}

            {activeTab === 'responsibilities' && (
              <div>
                <Section title="Responsibilities">
                  {role.responsibilities.map((r) => <Item key={r} text={r} icon="•" />)}
                </Section>
                <Section title="Deliverables">
                  {role.deliverables.map((d) => <Item key={d} text={d} icon="📦" />)}
                </Section>
              </div>
            )}

            {activeTab === 'tools' && (
              <div style={styles.toolGrid}>
                {role.tools.map((t) => (
                  <div key={t} style={styles.toolChip}>{t}</div>
                ))}
              </div>
            )}

            {activeTab === 'workflow' && (
              <div>
                <Section title="Inputs needed from">
                  {role.inputs.length === 0
                    ? <p style={styles.empty}>No upstream dependencies</p>
                    : role.inputs.map((inp) => (
                      <WorkflowItem
                        key={inp.roleId + inp.description}
                        roleTitle={roleMap.get(inp.roleId)?.title ?? inp.roleId}
                        description={inp.description}
                        direction="in"
                        onClick={() => {
                          const r = roleMap.get(inp.roleId);
                          if (r) selectNode(inp.roleId, r.position);
                        }}
                      />
                    ))
                  }
                </Section>
                <Section title="Outputs to">
                  {role.outputs.length === 0
                    ? <p style={styles.empty}>No downstream outputs</p>
                    : role.outputs.map((out) => (
                      <WorkflowItem
                        key={out.roleId + out.description}
                        roleTitle={roleMap.get(out.roleId)?.title ?? out.roleId}
                        description={out.description}
                        direction="out"
                        onClick={() => {
                          const r = roleMap.get(out.roleId);
                          if (r) selectNode(out.roleId, r.position);
                        }}
                      />
                    ))
                  }
                </Section>
              </div>
            )}
          </div>
        </>
      )}

      {/* Edge detail */}
      {edge && (
        <div style={styles.content}>
          <Section title="Event Trigger">
            <p style={styles.bodyText}>{edge.eventTrigger}</p>
          </Section>
          <Section title="Impact">
            <p style={styles.bodyText}>{edge.impact}</p>
          </Section>
          <div style={styles.edgeNavRow}>
            <button
              style={styles.edgeNavBtn}
              onClick={() => {
                const r = roleMap.get(edge.source);
                if (r) selectNode(edge.source, r.position);
              }}
            >
              ← {roleMap.get(edge.source)?.title}
            </button>
            <button
              style={styles.edgeNavBtn}
              onClick={() => {
                const r = roleMap.get(edge.target);
                if (r) selectNode(edge.target, r.position);
              }}
            >
              {roleMap.get(edge.target)?.title} →
            </button>
          </div>
        </div>
      )}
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

function Item({ text, icon }: { text: string; icon: string }) {
  return (
    <div style={styles.listItem}>
      <span style={styles.itemIcon}>{icon}</span>
      <span style={styles.itemText}>{text}</span>
    </div>
  );
}

function WorkflowItem({
  roleTitle, description, direction, onClick,
}: {
  roleTitle: string;
  description: string;
  direction: 'in' | 'out';
  onClick: () => void;
}) {
  const color = direction === 'in' ? '#3B82F6' : '#10B981';
  return (
    <div style={styles.workflowItem} onClick={onClick}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ color, fontSize: 12 }}>{direction === 'in' ? '← from' : '→ to'}</span>
        <span style={{ color, fontWeight: 600, fontSize: 12 }}>{roleTitle}</span>
      </div>
      <p style={{ margin: 0, color: '#8888a0', fontSize: 11, marginTop: 2 }}>{description}</p>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  panel: {
    position: 'absolute',
    top: 64,
    right: 0,
    bottom: 0,
    width: 340,
    background: '#10101a',
    borderLeft: '1px solid #2a2a3a',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 100,
    fontFamily: 'system-ui, -apple-system, sans-serif',
    overflow: 'hidden',
  },
  header: {
    padding: '16px 20px',
    borderBottom: '1px solid #2a2a3a',
    position: 'relative',
    flexShrink: 0,
  },
  badges: {
    display: 'flex',
    gap: 6,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  badge: {
    fontSize: 10,
    fontWeight: 600,
    padding: '2px 8px',
    borderRadius: 20,
    border: '1px solid transparent',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  title: {
    margin: '0 0 6px',
    fontSize: 18,
    fontWeight: 700,
    color: '#e8e8f0',
  },
  description: {
    margin: 0,
    fontSize: 12,
    color: '#8888a0',
    lineHeight: 1.5,
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    background: 'none',
    border: '1px solid #2a2a3a',
    color: '#8888a0',
    cursor: 'pointer',
    borderRadius: 4,
    padding: '2px 8px',
    fontSize: 12,
  },
  tabs: {
    display: 'flex',
    borderBottom: '1px solid #2a2a3a',
    flexShrink: 0,
  },
  tab: {
    flex: 1,
    padding: '10px 4px',
    background: 'none',
    border: 'none',
    color: '#8888a0',
    cursor: 'pointer',
    fontSize: 11,
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    borderBottom: '2px solid transparent',
  },
  tabActive: {
    color: '#e8e8f0',
    borderBottom: '2px solid #3B82F6',
  },
  content: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px 20px',
  },
  sectionTitle: {
    margin: '0 0 8px',
    fontSize: 10,
    fontWeight: 700,
    color: '#555566',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  listItem: {
    display: 'flex',
    gap: 8,
    marginBottom: 6,
    alignItems: 'flex-start',
  },
  itemIcon: {
    fontSize: 11,
    color: '#555566',
    flexShrink: 0,
    marginTop: 1,
  },
  itemText: {
    fontSize: 12,
    color: '#c0c0d0',
    lineHeight: 1.5,
  },
  toolGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 4,
  },
  toolChip: {
    background: '#1a1a28',
    border: '1px solid #2a2a3a',
    borderRadius: 6,
    padding: '4px 10px',
    fontSize: 11,
    color: '#c0c0d0',
    fontFamily: 'monospace',
  },
  simBtn: {
    width: '100%',
    marginTop: 12,
    padding: '10px',
    background: '#1a2a1a',
    border: '1px solid #10B981',
    borderRadius: 6,
    color: '#10B981',
    cursor: 'pointer',
    fontSize: 12,
    fontWeight: 600,
  },
  workflowItem: {
    background: '#1a1a28',
    border: '1px solid #2a2a3a',
    borderRadius: 6,
    padding: '8px 10px',
    marginBottom: 6,
    cursor: 'pointer',
  },
  bodyText: {
    fontSize: 13,
    color: '#c0c0d0',
    lineHeight: 1.6,
    margin: 0,
  },
  empty: {
    fontSize: 12,
    color: '#555566',
    margin: 0,
  },
  edgeFlow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  edgeRole: {
    fontSize: 12,
    color: '#8888a0',
  },
  arrow: {
    color: '#3B82F6',
    fontSize: 14,
  },
  edgeNavRow: {
    display: 'flex',
    gap: 8,
    marginTop: 12,
  },
  edgeNavBtn: {
    flex: 1,
    padding: '8px',
    background: '#1a1a28',
    border: '1px solid #2a2a3a',
    borderRadius: 6,
    color: '#8888a0',
    cursor: 'pointer',
    fontSize: 11,
  },
};
