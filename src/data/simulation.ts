import type { SimulationStep } from './types';

// ── Shared tail steps (QA → PM → Release → CTO) reused by multiple chains ──
const SHARED_TAIL: SimulationStep[] = [
  {
    id: 'sim-t4',
    nodeId: 'automation-qa-engineer',
    edgeId: 'devops-to-auto-qa',
    label: 'Automated test suite runs',
    description: 'GitHub Actions invokes the full Playwright E2E suite and API contract tests against the build artefact.',
  },
  {
    id: 'sim-t5',
    nodeId: 'qa-engineer-senior',
    edgeId: 'devops-to-qa-senior',
    label: 'Staging QA validation',
    description: 'Senior QA Engineer runs functional and regression tests on the staging environment. Critical paths verified.',
  },
  {
    id: 'sim-t6',
    nodeId: 'product-owner',
    edgeId: 'qa-senior-to-po',
    label: 'UAT notification sent',
    description: 'Product Owner is notified that QA has passed. Coordinates user acceptance testing with business stakeholders.',
  },
  {
    id: 'sim-t7',
    nodeId: 'project-manager',
    edgeId: 'po-to-pm',
    label: 'PM milestone logged',
    description: 'Project Manager receives delivery confirmation. Updates the project plan and notifies stakeholders.',
  },
  {
    id: 'sim-t8',
    nodeId: 'release-manager',
    edgeId: 'lead-qa-to-release',
    label: 'Release gate check',
    description: 'Release Manager reviews QA sign-off, CAB approval, and release checklist before authorising production deployment.',
  },
  {
    id: 'sim-t9',
    nodeId: 'cto',
    edgeId: 'pm-to-cto',
    label: 'Feature released to production',
    description: 'CTO is notified of successful production deployment. Feature is live. Post-release monitoring begins.',
  },
];

// ── 1. Frontend GitHub Push Chain (original) ─────────────────────────────
export const FRONTEND_PUSH_SIMULATION: SimulationStep[] = [
  {
    id: 'fe-sim-1',
    nodeId: 'frontend-engineer-mid',
    edgeId: null,
    label: '1 / 9 — Push to feature branch',
    description: 'Frontend Engineer pushes a feature branch and opens a pull request. CI checks are automatically triggered.',
  },
  {
    id: 'fe-sim-2',
    nodeId: 'frontend-engineer-lead',
    edgeId: 'fe-mid-to-lead',
    label: '2 / 9 — Lead reviews pull request',
    description: 'Lead Frontend Engineer reviews the PR for architecture alignment, code quality, and test coverage.',
  },
  {
    id: 'fe-sim-3',
    nodeId: 'devops-engineer',
    edgeId: 'fe-lead-to-devops',
    label: '3 / 9 — CI/CD pipeline triggered',
    description: 'Merge to main triggers the DevOps pipeline: build, lint, unit tests, security scan, and Docker image creation.',
  },
  ...SHARED_TAIL.map((s, i) => ({ ...s, id: `fe-sim-${i + 4}`, label: `${i + 4} / 9 — ${s.label}` })),
];

// ── 2. Backend GitHub Push Chain ─────────────────────────────────────────
export const BACKEND_PUSH_SIMULATION: SimulationStep[] = [
  {
    id: 'be-sim-1',
    nodeId: 'backend-engineer-mid',
    edgeId: null,
    label: '1 / 9 — Push backend feature branch',
    description: 'Backend Engineer completes an API or service feature and opens a pull request with migration scripts and tests.',
  },
  {
    id: 'be-sim-2',
    nodeId: 'backend-engineer-lead',
    edgeId: 'be-mid-to-lead',
    label: '2 / 9 — Lead reviews PR',
    description: 'Lead Backend Engineer reviews API design, database changes, and test coverage. DBA validates migration scripts.',
  },
  {
    id: 'be-sim-3',
    nodeId: 'devops-engineer',
    edgeId: null,
    label: '3 / 9 — CI/CD pipeline triggered',
    description: 'Merge to main triggers the backend CI/CD pipeline: build, API contract tests, security scan, and container build.',
  },
  ...SHARED_TAIL.map((s, i) => ({ ...s, id: `be-sim-${i + 4}`, label: `${i + 4} / 9 — ${s.label}` })),
];

// ── 3. Full-Stack Push Chain ──────────────────────────────────────────────
export const FULLSTACK_PUSH_SIMULATION: SimulationStep[] = [
  {
    id: 'fs-sim-1',
    nodeId: 'fullstack-engineer',
    edgeId: null,
    label: '1 / 9 — Push full-stack feature',
    description: 'Full-Stack Engineer delivers an end-to-end feature spanning UI and API layers, opens a multi-service PR.',
  },
  {
    id: 'fs-sim-2',
    nodeId: 'frontend-engineer-lead',
    edgeId: null,
    label: '2 / 9 — Frontend lead reviews UI',
    description: 'Lead Frontend Engineer validates the UI layer — component architecture, accessibility, and performance.',
  },
  {
    id: 'fs-sim-3',
    nodeId: 'devops-engineer',
    edgeId: 'fe-lead-to-devops',
    label: '3 / 9 — CI/CD pipeline triggered',
    description: 'Merge to main triggers the full pipeline covering both frontend and backend build artefacts.',
  },
  ...SHARED_TAIL.map((s, i) => ({ ...s, id: `fs-sim-${i + 4}`, label: `${i + 4} / 9 — ${s.label}` })),
];

// ── 4. Data Pipeline Chain ────────────────────────────────────────────────
export const DATA_PIPELINE_SIMULATION: SimulationStep[] = [
  {
    id: 'dp-sim-1',
    nodeId: 'data-engineer',
    edgeId: null,
    label: '1 / 8 — Pipeline run triggered',
    description: 'Data Engineer commits a new pipeline DAG or dbt model. The pipeline run is triggered in the orchestration platform.',
  },
  {
    id: 'dp-sim-2',
    nodeId: 'data-architect',
    edgeId: null,
    label: '2 / 8 — Data Architect reviews schema',
    description: 'Data Architect reviews the schema changes and data model against governance standards before promoting to production.',
  },
  {
    id: 'dp-sim-3',
    nodeId: 'analytics-engineer',
    edgeId: 'data-eng-to-analytics-eng',
    label: '3 / 8 — Analytics layer updated',
    description: 'Analytics Engineer builds or updates dbt models on top of the validated raw data, running dbt tests in CI.',
  },
  {
    id: 'dp-sim-4',
    nodeId: 'data-analyst',
    edgeId: 'analytics-eng-to-analyst',
    label: '4 / 8 — Analyst accesses clean data',
    description: 'Data Analyst queries the newly available clean models to build or refresh dashboards and KPI reports.',
  },
  {
    id: 'dp-sim-5',
    nodeId: 'product-owner',
    edgeId: 'analyst-to-po',
    label: '5 / 8 — Product Owner receives insights',
    description: 'Product Owner uses the fresh data insights to validate feature impact or reprioritise the backlog.',
  },
  {
    id: 'dp-sim-6',
    nodeId: 'project-manager',
    edgeId: null,
    label: '6 / 8 — PM updates delivery metrics',
    description: 'Project Manager incorporates the analytics data into status reports and delivery forecasts.',
  },
  {
    id: 'dp-sim-7',
    nodeId: 'engineering-manager',
    edgeId: null,
    label: '7 / 8 — Engineering Manager reviews',
    description: 'Engineering Manager reviews pipeline reliability metrics and data quality scores to assess team output.',
  },
  {
    id: 'dp-sim-8',
    nodeId: 'cto',
    edgeId: 'em-to-cto',
    label: '8 / 8 — CTO sees business metrics',
    description: 'CTO reviews the updated dashboards to track product KPIs, data platform costs, and strategic data initiatives.',
  },
];

// ── 5. AI / ML Pipeline Chain ─────────────────────────────────────────────
export const AI_PIPELINE_SIMULATION: SimulationStep[] = [
  {
    id: 'ai-sim-1',
    nodeId: 'ml-engineer',
    edgeId: null,
    label: '1 / 9 — Model training run starts',
    description: 'ML Engineer kicks off a training experiment with new features or hyperparameters. Results logged in MLflow.',
  },
  {
    id: 'ai-sim-2',
    nodeId: 'ai-engineer',
    edgeId: 'ml-to-ai-eng',
    label: '2 / 9 — Model packaged for inference',
    description: 'AI Engineer wraps the winning model artefact in a FastAPI inference service and deploys it to staging.',
  },
  {
    id: 'ai-sim-3',
    nodeId: 'ai-solution-architect',
    edgeId: null,
    label: '3 / 9 — AI Architect approves deployment',
    description: 'AI Solution Architect reviews benchmark scores, latency SLOs, and responsible AI evaluation before sign-off.',
  },
  {
    id: 'ai-sim-4',
    nodeId: 'backend-engineer-senior',
    edgeId: 'ai-eng-to-be-senior',
    label: '4 / 9 — Backend integrates AI service',
    description: 'Senior Backend Engineer integrates the AI inference API into the product backend, adding guardrails and logging.',
  },
  {
    id: 'ai-sim-5',
    nodeId: 'qa-engineer-senior',
    edgeId: 'be-senior-to-qa-senior',
    label: '5 / 9 — QA validates AI feature',
    description: 'Senior QA Engineer runs functional and adversarial tests on the AI-powered feature in the staging environment.',
  },
  {
    id: 'ai-sim-6',
    nodeId: 'product-owner',
    edgeId: 'qa-senior-to-po',
    label: '6 / 9 — Product Owner signs off UAT',
    description: 'Product Owner coordinates user acceptance testing and validates that the AI feature meets acceptance criteria.',
  },
  {
    id: 'ai-sim-7',
    nodeId: 'project-manager',
    edgeId: 'po-to-pm',
    label: '7 / 9 — PM logs milestone',
    description: 'Project Manager records the AI feature milestone and communicates delivery status to stakeholders.',
  },
  {
    id: 'ai-sim-8',
    nodeId: 'release-manager',
    edgeId: 'lead-qa-to-release',
    label: '8 / 9 — Release gate check',
    description: 'Release Manager confirms AI safety checks, model monitoring setup, and rollback plan before production release.',
  },
  {
    id: 'ai-sim-9',
    nodeId: 'cto',
    edgeId: 'pm-to-cto',
    label: '9 / 9 — AI feature live in production',
    description: 'CTO is notified. AI feature is live. Model drift monitoring and A/B evaluation begin automatically.',
  },
];

// ── Legacy export kept for backward compat ────────────────────────────────
export const GIT_PUSH_SIMULATION = FRONTEND_PUSH_SIMULATION;

// ── Determine which chain to start based on the active role ──────────────
export type SimChainKey = 'frontend' | 'backend' | 'fullstack' | 'data' | 'ai';

const DEPT_TO_CHAIN: Record<string, SimChainKey> = {
  frontend:  'frontend',
  design:    'frontend',
  backend:   'backend',
  fullstack: 'fullstack',
  data:      'data',
  ai:        'ai',
};

// Roles whose departments CAN trigger a simulation and what chain they use
export function getChainForDepartment(dept: string): SimulationStep[] | null {
  const key = DEPT_TO_CHAIN[dept as SimChainKey];
  if (!key) return null;
  const map: Record<SimChainKey, SimulationStep[]> = {
    frontend:  FRONTEND_PUSH_SIMULATION,
    backend:   BACKEND_PUSH_SIMULATION,
    fullstack: FULLSTACK_PUSH_SIMULATION,
    data:      DATA_PIPELINE_SIMULATION,
    ai:        AI_PIPELINE_SIMULATION,
  };
  return map[key];
}

export function getChainLabel(dept: string): string {
  const labels: Record<string, string> = {
    frontend:  '▶ Simulate GitHub Push Chain',
    design:    '▶ Simulate GitHub Push Chain',
    backend:   '▶ Simulate Backend Push Chain',
    fullstack: '▶ Simulate Full-Stack Push Chain',
    data:      '▶ Simulate Data Pipeline Chain',
    ai:        '▶ Simulate AI/ML Pipeline Chain',
  };
  return labels[dept] ?? '▶ Simulate Workflow';
}
