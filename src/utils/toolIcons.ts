export interface ToolIconInfo {
  url: string;
  color: string;
}

const DI = (name: string) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${name}/${name}-original.svg`;

const SI = (slug: string, hex = 'ffffff') =>
  `https://cdn.simpleicons.org/${slug}/${hex}`;

export const TOOL_ICONS: Record<string, ToolIconInfo> = {
  // ── VCS / Dev platform ──────────────────────────────────────────────────
  'GitHub':              { url: DI('github'),          color: '#e8e8e8' },
  'GitHub Actions':      { url: SI('githubactions','2088FF'), color: '#2088ff' },

  // ── Frontend stack ──────────────────────────────────────────────────────
  'React':               { url: DI('react'),           color: '#61dafb' },
  'TypeScript':          { url: DI('typescript'),      color: '#3178c6' },
  'Vite':                { url: SI('vite','646CFF'),   color: '#646cff' },
  'Storybook':           { url: SI('storybook','FF4785'), color: '#ff4785' },
  'Chromatic':           { url: SI('chromatic','FC521F'), color: '#fc521f' },
  'Sentry':              { url: SI('sentry','362D59'), color: '#8072b4' },
  'Chrome DevTools':     { url: SI('googlechrome','4285F4'), color: '#4285f4' },
  'Figma':               { url: DI('figma'),           color: '#f24e1e' },
  'Zeplin':              { url: SI('zeplin','F69833'), color: '#f69833' },
  'Adobe Illustrator':   { url: DI('illustrator'),    color: '#ff9a00' },

  // ── Backend languages ───────────────────────────────────────────────────
  'Node.js':             { url: DI('nodejs'),          color: '#339933' },
  'Node.js / Python / Go': { url: DI('nodejs'),       color: '#339933' },
  'Node.js / Python':    { url: DI('nodejs'),          color: '#339933' },
  'Python':              { url: DI('python'),          color: '#3776ab' },
  'Go':                  { url: DI('go'),              color: '#00add8' },
  'FastAPI':             { url: DI('fastapi'),         color: '#009688' },
  'OpenAPI':             { url: SI('openapiinitiative','6BA539'), color: '#6ba539' },
  'Postman':             { url: DI('postman'),         color: '#ff6c37' },

  // ── Databases ───────────────────────────────────────────────────────────
  'PostgreSQL':          { url: DI('postgresql'),      color: '#336791' },
  'MySQL':               { url: DI('mysql'),           color: '#4479a1' },
  'MongoDB':             { url: DI('mongodb'),         color: '#47a248' },
  'Redis':               { url: DI('redis'),           color: '#dc382d' },
  'Snowflake':           { url: SI('snowflake','29B5E8'), color: '#29b5e8' },
  'BigQuery':            { url: SI('googlebigquery','4285F4'), color: '#4285f4' },
  'DataGrip':            { url: DI('datagrip'),        color: '#22d88f' },
  'SQL':                 { url: DI('postgresql'),      color: '#336791' },
  'pg_stat_statements':  { url: DI('postgresql'),      color: '#336791' },
  'pgBadger':            { url: DI('postgresql'),      color: '#336791' },

  // ── Message queues ──────────────────────────────────────────────────────
  'Kafka':               { url: SI('apachekafka','231F20'), color: '#aaaaaa' },

  // ── Containers / Orchestration ──────────────────────────────────────────
  'Docker':              { url: DI('docker'),          color: '#2496ed' },
  'Kubernetes':          { url: DI('kubernetes'),      color: '#326ce5' },
  'Helm':                { url: SI('helm','277A9F'),   color: '#277a9f' },
  'Packer':              { url: SI('packer','02A8EF'), color: '#02a8ef' },

  // ── Cloud ───────────────────────────────────────────────────────────────
  'AWS/GCP Console':     { url: SI('amazonaws','FF9900'), color: '#ff9900' },
  'AWS/GCP/Azure':       { url: SI('amazonaws','FF9900'), color: '#ff9900' },
  'AWS Security Hub':    { url: SI('amazonaws','FF9900'), color: '#ff9900' },
  'SageMaker':           { url: SI('amazonaws','FF9900'), color: '#ff9900' },
  'Vertex AI':           { url: SI('googlecloud','4285F4'), color: '#4285f4' },
  'CloudFormation':      { url: SI('amazonaws','FF9900'), color: '#ff9900' },
  'Pulumi':              { url: SI('pulumi','8A3391'),  color: '#8a3391' },

  // ── IaC / DevOps ────────────────────────────────────────────────────────
  'Terraform':           { url: DI('terraform'),       color: '#7b42bc' },

  // ── Monitoring / Observability ──────────────────────────────────────────
  'Datadog':             { url: SI('datadog','632CA6'), color: '#a474e6' },
  'Grafana':             { url: SI('grafana','F46800'), color: '#f46800' },
  'Prometheus':          { url: SI('prometheus','E6522C'), color: '#e6522c' },
  'PagerDuty':           { url: SI('pagerduty','06AC38'), color: '#06ac38' },
  'OpenTelemetry':       { url: SI('opentelemetry','000000'), color: '#888' },

  // ── Security ────────────────────────────────────────────────────────────
  'Vault':               { url: SI('vault','FFEC6E'),  color: '#ffec6e' },
  'Snyk':                { url: SI('snyk','4C4A73'),   color: '#8b86b9' },

  // ── Data / Analytics ────────────────────────────────────────────────────
  'Apache Spark':        { url: SI('apachespark','E25A1C'), color: '#e25a1c' },
  'Airflow':             { url: SI('apacheairflow','017CEE'), color: '#017cee' },
  'dbt':                 { url: SI('dbt','FF694B'),    color: '#ff694b' },
  'Databricks':          { url: SI('databricks','FF3621'), color: '#ff3621' },
  'Tableau':             { url: SI('tableau','E97627'), color: '#e97627' },
  'Looker':              { url: SI('looker','4285F4'),  color: '#4285f4' },
  'Power BI':            { url: SI('powerbi','F2C811'), color: '#f2c811' },
  'Jupyter':             { url: DI('jupyter'),         color: '#f37626' },
  'LookML':              { url: SI('looker','4285F4'),  color: '#4285f4' },
  'Metabase':            { url: SI('metabase','509EE3'), color: '#509ee3' },

  // ── AI / ML ─────────────────────────────────────────────────────────────
  'MLflow':              { url: SI('mlflow','0194E2'),  color: '#0194e2' },
  'Weights & Biases':    { url: SI('weightsandbiases','FFBE00'), color: '#ffbe00' },
  'PyTorch':             { url: DI('pytorch'),         color: '#ee4c2c' },
  'Kubeflow':            { url: SI('kubeflow','1273F7'), color: '#1273f7' },
  'OpenAI API':          { url: SI('openai','412991'),  color: '#a180ff' },
  'OpenAI Playground':   { url: SI('openai','412991'),  color: '#a180ff' },
  'Anthropic API':       { url: SI('anthropic','C4805B'), color: '#c4805b' },
  'Anthropic Console':   { url: SI('anthropic','C4805B'), color: '#c4805b' },
  'LangChain':           { url: SI('langchain','1C3C3C'), color: '#4aaa8a' },
  'Langchain':           { url: SI('langchain','1C3C3C'), color: '#4aaa8a' },
  'scikit-learn':        { url: SI('scikitlearn','F7931E'), color: '#f7931e' },
  'TensorRT':            { url: SI('nvidia','76B900'),  color: '#76b900' },
  'ONNX':                { url: SI('onnx','005CED'),   color: '#005ced' },

  // ── Testing ─────────────────────────────────────────────────────────────
  'Playwright':          { url: SI('playwright','2EAD33'), color: '#2ead33' },
  'Cypress':             { url: SI('cypress','17202C'), color: '#7bdee0' },
  'Jest':                { url: DI('jest'),             color: '#c21325' },
  'k6':                  { url: SI('k6','7D64FF'),     color: '#7d64ff' },
  'k6 / JMeter':         { url: SI('k6','7D64FF'),     color: '#7d64ff' },
  'BrowserStack':        { url: SI('browserstack','FF6C37'), color: '#ff6c37' },
  'LambdaTest':          { url: SI('lambdatest','1EB57B'), color: '#1eb57b' },
  'Allure':              { url: SI('allure','000000'),  color: '#888' },
  'TestRail':            { url: SI('testrail','65C179'), color: '#65c179' },

  // ── UX / Design ─────────────────────────────────────────────────────────
  'Miro':                { url: SI('miro','FFD02F'),   color: '#ffd02f' },
  'Notion':              { url: SI('notion','000000'),  color: '#aaaaaa' },
  'Hotjar':              { url: SI('hotjar','FD3A5C'),  color: '#fd3a5c' },

  // ── Project management ──────────────────────────────────────────────────
  'Jira':                { url: DI('jira'),             color: '#0052cc' },
  'Jira Portfolio':      { url: DI('jira'),             color: '#0052cc' },
  'Confluence':          { url: DI('confluence'),       color: '#3d7fc4' },
  'Slack':               { url: DI('slack'),            color: '#4a154b' },
  'MS Project':          { url: SI('microsoftproject','217346'), color: '#217346' },
  'Google Workspace':    { url: SI('google','4285F4'),  color: '#4285f4' },
  'Zoom':                { url: SI('zoom','2D8CFF'),    color: '#2d8cff' },
  'Lucidchart':          { url: SI('lucidchart','E6550D'), color: '#e6550d' },
  'Microsoft Visio':     { url: SI('microsoftvisio','3955A3'), color: '#3955a3' },
  'Lattice':             { url: SI('lattice','845EEE'),  color: '#845eee' },
  'ServiceNow':          { url: SI('servicenow','81B5A1'), color: '#81b5a1' },
  'Zendesk':             { url: SI('zendesk','03363D'),  color: '#03a87c' },

  // ── Architecture / Documentation ────────────────────────────────────────
  'Draw.io':             { url: SI('diagramsdotnet','F08705'), color: '#f08705' },
  'Docusaurus':          { url: SI('docusaurus','3ECC5F'), color: '#3ecc5f' },
  'Markdown':            { url: SI('markdown','000000'), color: '#aaaaaa' },
  'Stoplight':           { url: SI('stoplight','75EA50'), color: '#75ea50' },
};

export function getToolIconInfo(toolName: string): ToolIconInfo | null {
  if (TOOL_ICONS[toolName]) return TOOL_ICONS[toolName];

  // Fuzzy fallback for compound names like "Node.js / Python / Go"
  const lower = toolName.toLowerCase();
  for (const [key, info] of Object.entries(TOOL_ICONS)) {
    if (lower.includes(key.toLowerCase()) || key.toLowerCase().includes(lower)) {
      return info;
    }
  }
  return null;
}
