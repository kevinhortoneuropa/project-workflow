export type Level =
  | 'contributor'
  | 'specialist'
  | 'lead'
  | 'architect'
  | 'management'
  | 'executive';

export type Department =
  | 'frontend'
  | 'backend'
  | 'qa'
  | 'devops'
  | 'data'
  | 'ai'
  | 'product'
  | 'design'
  | 'architecture'
  | 'management'
  | 'security'
  | 'fullstack';

export type Layer = 1 | 2 | 3 | 4;

export type RelationshipType =
  | 'reports-to'
  | 'collaborates'
  | 'reviews'
  | 'triggers'
  | 'depends-on'
  | 'notifies'
  | 'escalates-to'
  | 'delivers-to';

export interface RoleDependency {
  roleId: string;
  description: string;
}

export interface Role {
  id: string;
  title: string;
  level: Level;
  department: Department;
  description: string;
  responsibilities: string[];
  tools: string[];
  deliverables: string[];
  inputs: RoleDependency[];
  outputs: RoleDependency[];
  risks: string[];
  kpis: string[];
  githubEvents: string[];
  layer: Layer;
}

export interface ProcessedRole extends Role {
  position: [number, number, number];
  nodeRadius: number;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  relationshipType: RelationshipType;
  actionLabel: string;
  eventTrigger: string;
  impact: string;
}

export interface SimulationStep {
  id: string;
  nodeId: string;
  edgeId: string | null;
  label: string;
  description: string;
}
