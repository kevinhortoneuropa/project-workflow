import { useState, useEffect } from 'react';
import { ROLES } from '../../data/roles';
import { DEPARTMENT_COLORS, DEPARTMENT_LABELS } from '../../utils/colors';
import { useStore } from '../../store/useStore';
import type { ProcessedRole } from '../../data/types';
import { computeRolePositions } from '../../utils/sphereLayout';
import { TOOL_DESCRIPTIONS } from '../../utils/toolDescriptions';
import { getToolIconInfo } from '../../utils/toolIcons';
import { getChainForDepartment, getChainLabel } from '../../data/simulation';

const processedRoles: ProcessedRole[] = computeRolePositions(ROLES);
const roleMap = new Map(processedRoles.map((r) => [r.id, r]));

type LeftTab = 'overview' | 'tools' | 'reports' | 'behavior';

export function LeftPanel() {
  const { selectedNodeId, selectNode, startSimulation } = useStore();
  const [activeTab, setActiveTab] = useState<LeftTab>('overview');

  useEffect(() => {
    setActiveTab('overview');
  }, [selectedNodeId]);

  const role = selectedNodeId ? roleMap.get(selectedNodeId) : null;
  if (!role) return null;

  const deptColor = DEPARTMENT_COLORS[role.department];
  const examples = buildExamples(role);

  return (
    <div style={styles.panel}>
      {/* Mini header */}
      <div style={styles.header}>
        <span style={{ ...styles.badge, background: deptColor + '22', color: deptColor, borderColor: deptColor + '44' }}>
          {DEPARTMENT_LABELS[role.department]}
        </span>
        <div style={styles.title}>{role.title}</div>
        <div style={styles.subtitle}>{role.level.charAt(0).toUpperCase() + role.level.slice(1)}</div>
      </div>

      {/* Tab bar */}
      <div style={styles.tabs}>
        {(['overview', 'tools', 'reports', 'behavior'] as LeftTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{ ...styles.tab, ...(activeTab === tab ? styles.tabActive : {}) }}
          >
            {tab === 'overview' ? 'Overview' : tab === 'tools' ? 'Tools' : tab === 'reports' ? 'Reports' : 'Behavior'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={styles.content}>

        {/* ── OVERVIEW TAB ──────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div>
            {(() => {
              const chain = getChainForDepartment(role.department);
              const isInitiatorLevel = !['management', 'executive', 'architect'].includes(role.level);
              if (chain && isInitiatorLevel) {
                return (
                  <button onClick={() => startSimulation(chain)} style={styles.simBtn}>
                    {getChainLabel(role.department)}
                  </button>
                );
              }
              return null;
            })()}

            {role.kpis.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <SubHeader label="KPIs / Success Signals" color="#3B82F6" />
                {role.kpis.map((k, i) => (
                  <div key={i} style={styles.bulletRow}>
                    <span style={{ color: '#3B82F6', fontSize: 10, flexShrink: 0 }}>◆</span>
                    <span style={styles.bulletText}>{k}</span>
                  </div>
                ))}
              </div>
            )}

            {role.responsibilities.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <SubHeader label="Responsibilities" color="#A78BFA" />
                {role.responsibilities.map((r, i) => (
                  <div key={i} style={styles.bulletRow}>
                    <span style={{ color: '#A78BFA', fontSize: 10, flexShrink: 0 }}>•</span>
                    <span style={styles.bulletText}>{r}</span>
                  </div>
                ))}
              </div>
            )}

            {role.risks.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <SubHeader label="Key Risks" color="#F59E0B" />
                {role.risks.map((r, i) => (
                  <div key={i} style={styles.bulletRow}>
                    <span style={{ color: '#F59E0B', fontSize: 10, flexShrink: 0 }}>⚠</span>
                    <span style={styles.bulletText}>{r}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── TOOLS TAB ─────────────────────────────────────────────── */}
        {activeTab === 'tools' && (
          <div>
            <div style={styles.sectionNote}>How {role.title} uses each tool</div>
            {role.tools.map((tool) => {
              const icon = getToolIconInfo(tool);
              return (
                <div key={tool} style={styles.toolRow}>
                  <div style={styles.toolIconWrap}>
                    {icon
                      ? <img src={icon.url} alt={tool} style={{ width: 20, height: 20, objectFit: 'contain' }} />
                      : <div style={{ width: 20, height: 20, borderRadius: 4, background: '#2a2a3a' }} />
                    }
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ ...styles.toolName, color: icon?.color ?? '#c0c0d0' }}>{tool}</div>
                    <div style={styles.toolDesc}>
                      {TOOL_DESCRIPTIONS[tool] ?? 'Supports team collaboration and delivery workflows'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── REPORTS TAB ───────────────────────────────────────────── */}
        {activeTab === 'reports' && (
          <div>
            <SubHeader label="Reports To" color="#10B981" />
            {role.outputs.length === 0
              ? <EmptyNote text="No outbound reporting defined" />
              : role.outputs.map((out) => {
                  const target = roleMap.get(out.roleId);
                  return (
                    <ReportCard
                      key={out.roleId + out.description}
                      roleName={target?.title ?? out.roleId}
                      description={out.description}
                      direction="to"
                      accentColor={target ? DEPARTMENT_COLORS[target.department] : '#6B7280'}
                      onClick={() => target && selectNode(out.roleId, target.position)}
                    />
                  );
                })
            }

            <div style={{ marginTop: 20 }}>
              <SubHeader label="Reported From" color="#3B82F6" />
              {role.inputs.length === 0
                ? <EmptyNote text="No inbound reporting defined" />
                : role.inputs.map((inp) => {
                    const source = roleMap.get(inp.roleId);
                    return (
                      <ReportCard
                        key={inp.roleId + inp.description}
                        roleName={source?.title ?? inp.roleId}
                        description={inp.description}
                        direction="from"
                        accentColor={source ? DEPARTMENT_COLORS[source.department] : '#6B7280'}
                        onClick={() => source && selectNode(inp.roleId, source.position)}
                      />
                    );
                  })
              }
            </div>
          </div>
        )}

        {/* ── BEHAVIOR TAB ──────────────────────────────────────────── */}
        {activeTab === 'behavior' && (
          <div>
            <SubHeader label="Actions & Events" color="#F59E0B" />
            {role.githubEvents.length > 0
              ? role.githubEvents.map((ev, i) => (
                  <div key={i} style={styles.actionCard}>
                    <span style={styles.actionBullet}>→</span>
                    <span style={styles.actionText}>{ev}</span>
                  </div>
                ))
              : <EmptyNote text="No tracked events defined" />
            }

            <div style={{ marginTop: 20 }}>
              <SubHeader label="Typical Outputs & Reports" color="#A78BFA" />
              {role.deliverables.map((d, i) => (
                <div key={i} style={styles.delivRow}>
                  <span style={styles.delivIcon}>📤</span>
                  <span style={styles.delivText}>{d}</span>
                </div>
              ))}
              {role.outputs.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  {role.outputs.slice(0, 3).map((out) => {
                    const target = roleMap.get(out.roleId);
                    return (
                      <div key={out.roleId} style={styles.reportTarget}>
                        <span style={{ color: '#A78BFA', fontSize: 11 }}>→ to </span>
                        <span
                          style={styles.reportTargetLink}
                          onClick={() => target && selectNode(out.roleId, target.position)}
                        >
                          {target?.title ?? out.roleId}
                        </span>
                        <span style={{ color: '#555566', fontSize: 11 }}> — {out.description}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ marginTop: 20 }}>
              <SubHeader label="Examples" color="#34D399" />
              {examples.map((ex, i) => (
                <div key={i} style={styles.exampleCard}>
                  <div style={styles.exampleScenario}>{ex.scenario}</div>
                  <div style={styles.exampleDetail}>{ex.detail}</div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function SubHeader({ label, color }: { label: string; color: string }) {
  return (
    <div style={{ fontSize: 9, fontWeight: 700, color: '#555566', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
      <span style={{ color, fontSize: 7 }}>■</span>{label}
    </div>
  );
}

function EmptyNote({ text }: { text: string }) {
  return <div style={{ fontSize: 11, color: '#444455', fontStyle: 'italic', marginBottom: 8 }}>{text}</div>;
}

function ReportCard({ roleName, description, direction, accentColor, onClick }: {
  roleName: string;
  description: string;
  direction: 'to' | 'from';
  accentColor: string;
  onClick: () => void;
}) {
  return (
    <div
      style={{ ...styles.reportCard, borderLeftColor: accentColor + '99' }}
      onClick={onClick}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 }}>
        <span style={{ fontSize: 10, color: direction === 'to' ? '#10B981' : '#3B82F6', fontWeight: 600 }}>
          {direction === 'to' ? '↑ reports to' : '↓ from'}
        </span>
        <span style={{ fontSize: 12, fontWeight: 600, color: accentColor }}>{roleName}</span>
      </div>
      <div style={{ fontSize: 11, color: '#8888a0', lineHeight: 1.45 }}>{description}</div>
    </div>
  );
}

// ── Example generator ──────────────────────────────────────────────────────────

function buildExamples(role: ProcessedRole): { scenario: string; detail: string }[] {
  const out: { scenario: string; detail: string }[] = [];

  if (role.responsibilities.length > 0 && role.outputs.length > 0) {
    const dep = role.outputs[0];
    const target = roleMap.get(dep.roleId);
    out.push({
      scenario: role.responsibilities[0],
      detail: `${role.title} completes this task, then delivers "${dep.description.toLowerCase()}" to ${target?.title ?? dep.roleId}.`,
    });
  }

  if (role.tools.length > 0 && role.deliverables.length > 0) {
    const toolList = role.tools.slice(0, 2).join(' and ');
    out.push({
      scenario: `Delivering: ${role.deliverables[0]}`,
      detail: `Uses ${toolList} to produce this deliverable, then shares it with downstream stakeholders.`,
    });
  }

  if (role.inputs.length > 0 && role.githubEvents.length > 0) {
    const dep = role.inputs[0];
    const source = roleMap.get(dep.roleId);
    out.push({
      scenario: role.githubEvents[0],
      detail: `Triggered after receiving "${dep.description.toLowerCase()}" from ${source?.title ?? dep.roleId}.`,
    });
  }

  if (out.length === 0) {
    out.push({
      scenario: `${role.title} in action`,
      detail: `Coordinates with ${role.inputs.length + role.outputs.length} other roles using ${role.tools.slice(0, 3).join(', ')}.`,
    });
  }

  return out.slice(0, 3);
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  panel: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 300,
    background: '#0c0c18',
    borderRight: '1px solid #2a2a3a',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 100,
    fontFamily: 'system-ui, -apple-system, sans-serif',
    overflow: 'hidden',
  },
  header: {
    padding: '14px 16px 12px',
    borderBottom: '1px solid #2a2a3a',
    flexShrink: 0,
  },
  badge: {
    display: 'inline-block',
    fontSize: 9,
    fontWeight: 700,
    padding: '2px 7px',
    borderRadius: 20,
    border: '1px solid transparent',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: 700,
    color: '#e8e8f0',
    lineHeight: 1.2,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 10,
    color: '#555566',
    letterSpacing: '0.04em',
  },
  tabs: {
    display: 'flex',
    borderBottom: '1px solid #2a2a3a',
    flexShrink: 0,
  },
  tab: {
    flex: 1,
    padding: '9px 4px',
    background: 'none',
    border: 'none',
    color: '#8888a0',
    cursor: 'pointer',
    fontSize: 10,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    borderBottom: '2px solid transparent',
  },
  tabActive: {
    color: '#e8e8f0',
    borderBottom: '2px solid #3B82F6',
  },
  content: {
    flex: 1,
    overflowY: 'auto',
    padding: '14px 14px',
  },
  simBtn: {
    width: '100%',
    marginBottom: 16,
    padding: '9px',
    background: '#1a2a1a',
    border: '1px solid #10B981',
    borderRadius: 6,
    color: '#10B981',
    cursor: 'pointer',
    fontSize: 11,
    fontWeight: 600,
  },
  bulletRow: {
    display: 'flex',
    gap: 7,
    alignItems: 'flex-start',
    marginBottom: 5,
  },
  bulletText: {
    fontSize: 11,
    color: '#c0c0d0',
    lineHeight: 1.45,
  },
  sectionNote: {
    fontSize: 10,
    color: '#444455',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  toolRow: {
    display: 'flex',
    gap: 10,
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  toolIconWrap: {
    width: 20,
    height: 20,
    flexShrink: 0,
    marginTop: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolName: {
    fontSize: 12,
    fontWeight: 600,
    color: '#c0c0d0',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  toolDesc: {
    fontSize: 11,
    color: '#888898',
    lineHeight: 1.45,
  },
  reportCard: {
    background: '#111122',
    borderLeft: '3px solid #2a2a3a',
    borderRadius: '0 6px 6px 0',
    padding: '8px 10px',
    marginBottom: 6,
    cursor: 'pointer',
    transition: 'background 0.15s',
  },
  actionCard: {
    display: 'flex',
    gap: 8,
    alignItems: 'flex-start',
    marginBottom: 7,
    background: '#111122',
    borderRadius: 6,
    padding: '7px 10px',
  },
  actionBullet: {
    color: '#F59E0B',
    fontSize: 12,
    flexShrink: 0,
    marginTop: 1,
  },
  actionText: {
    fontSize: 11,
    color: '#c0c0d0',
    lineHeight: 1.45,
  },
  delivRow: {
    display: 'flex',
    gap: 7,
    alignItems: 'flex-start',
    marginBottom: 5,
  },
  delivIcon: {
    fontSize: 11,
    flexShrink: 0,
    marginTop: 1,
  },
  delivText: {
    fontSize: 11,
    color: '#a0a0b8',
    lineHeight: 1.4,
  },
  reportTarget: {
    fontSize: 11,
    lineHeight: 1.7,
    marginBottom: 2,
  },
  reportTargetLink: {
    color: '#c0c0d0',
    cursor: 'pointer',
    textDecoration: 'underline',
    textDecorationStyle: 'dotted',
    textUnderlineOffset: 2,
    fontSize: 11,
  },
  exampleCard: {
    background: '#0e1a14',
    border: '1px solid #1a3a28',
    borderRadius: 6,
    padding: '10px 12px',
    marginBottom: 8,
  },
  exampleScenario: {
    fontSize: 11,
    fontWeight: 600,
    color: '#34D399',
    marginBottom: 4,
    lineHeight: 1.35,
  },
  exampleDetail: {
    fontSize: 11,
    color: '#8888a0',
    lineHeight: 1.5,
  },
};
