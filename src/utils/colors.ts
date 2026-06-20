import type { Department, Layer, Level, RelationshipType } from '../data/types';

export const DEPARTMENT_COLORS: Record<Department, string> = {
  frontend:     '#00b4ff',
  backend:      '#9933ff',
  qa:           '#ffcc00',
  devops:       '#00ff88',
  data:         '#ff2d9b',
  ai:           '#cc44ff',
  product:      '#ff7700',
  design:       '#00e5ff',
  architecture: '#4488ff',
  management:   '#ff3355',
  security:     '#88ff00',
  fullstack:    '#00ffbb',
};

export const DEPARTMENT_LABELS: Record<Department, string> = {
  frontend:     'Frontend',
  backend:      'Backend',
  qa:           'QA',
  devops:       'DevOps',
  data:         'Data',
  ai:           'AI/ML',
  product:      'Product',
  design:       'Design',
  architecture: 'Architecture',
  management:   'Management',
  security:     'Security',
  fullstack:    'Full-stack',
};

export const LEVEL_COLORS: Record<Level, string> = {
  contributor: '#4488ff',
  specialist:  '#00ccff',
  lead:        '#00ff88',
  architect:   '#aa44ff',
  management:  '#ffaa00',
  executive:   '#ff3355',
};

export const LEVEL_LABELS: Record<Level, string> = {
  contributor: 'Contributor',
  specialist:  'Specialist',
  lead:        'Lead / Senior',
  architect:   'Architect',
  management:  'Management',
  executive:   'Executive',
};

export const EDGE_COLORS: Record<RelationshipType, string> = {
  'reports-to':   '#4488ff',
  'collaborates': '#00ccff',
  'reviews':      '#ffaa00',
  'triggers':     '#00ff88',
  'depends-on':   '#aa44ff',
  'notifies':     '#ff44aa',
  'escalates-to': '#ff2244',
  'delivers-to':  '#00eeff',
};

export const EDGE_LABELS: Record<RelationshipType, string> = {
  'reports-to':   'Reports To',
  'collaborates': 'Collaborates',
  'reviews':      'Reviews',
  'triggers':     'Triggers',
  'depends-on':   'Depends On',
  'notifies':     'Notifies',
  'escalates-to': 'Escalates To',
  'delivers-to':  'Delivers To',
};

export const LAYER_SHELL_CONFIGS: Record<Layer, { color: string; emissiveColor: string; opacity: number; label: string }> = {
  1: { color: '#1144ff', emissiveColor: '#2266ff', opacity: 0.22, label: 'Contributors (Surface)' },
  2: { color: '#7700cc', emissiveColor: '#9911ee', opacity: 0.27, label: 'Specialists (Inner)' },
  3: { color: '#0099cc', emissiveColor: '#00ccff', opacity: 0.32, label: 'Leads & Architects (Strategic)' },
  4: { color: '#cc3300', emissiveColor: '#ff6600', opacity: 0.55, label: 'Leadership (Core)' },
};

export const LAYER_LABELS: Record<Layer, string> = {
  1: 'Contributor',
  2: 'Specialist',
  3: 'Strategic',
  4: 'Core',
};
