const CHECKS = [
  { id: 'event-model', points: 10, message: 'Defines audit event model.', test: t => /(actor|action|resource|target|timestamp|event id|event_id)/i.test(t) && /(audit event|event model|audit record|schema)/i.test(t) },
  { id: 'actor-identity', points: 8, message: 'Explains actor identity and impersonation.', test: t => /(actor|user_id|service account|api key|impersonat|admin|principal)/i.test(t) },
  { id: 'action-taxonomy', points: 7, message: 'Lists actions and categories.', test: t => /(created|updated|deleted|login|logout|permission|export|action|category|taxonomy)/i.test(t) },
  { id: 'resource-scope', points: 8, message: 'Documents resource, tenant, and workspace scope.', test: t => /(resource|object|tenant|workspace|organization|project|account_id|resource_id)/i.test(t) },
  { id: 'retention', points: 8, message: 'States retention and deletion policy.', test: t => /(retention|retain|days|months|years|delete|purge|archive)/i.test(t) },
  { id: 'filtering-pagination', points: 8, message: 'Covers filtering, sorting, and pagination.', test: t => /(filter|date range|from|to|sort|cursor|page|pagination|limit)/i.test(t) },
  { id: 'export-api', points: 7, message: 'Documents export/download behavior.', test: t => /(export|download|csv|json|ndjson|signed url|bulk)/i.test(t) },
  { id: 'integrity', points: 9, message: 'Mentions tamper evidence or integrity.', test: t => /(tamper|immutable|append-only|hash|signature|integrity|chain|wORM|write once)/i.test(t) },
  { id: 'privacy-redaction', points: 8, message: 'Covers sensitive data and redaction.', test: t => /(PII|sensitive|secret|token|password|redact|masked|personal data)/i.test(t) },
  { id: 'permissions', points: 7, message: 'Explains who can view audit logs.', test: t => /(permission|role|scope|admin|viewer|rbac|least privilege|access)/i.test(t) },
  { id: 'correlation', points: 6, message: 'Includes request IDs or correlation IDs.', test: t => /(request id|request_id|trace id|trace_id|correlation|ip address|user agent)/i.test(t) },
  { id: 'examples', points: 8, message: 'Includes concrete API examples.', test: t => /(curl|```bash|```json|GET\s+\/|POST\s+\/)/i.test(t) && /(audit|events|logs)/i.test(t) },
  { id: 'latency-completeness', points: 4, message: 'Explains delivery latency and completeness.', test: t => /(latency|eventual|delay|near real-time|complete|missing|backfill)/i.test(t) },
  { id: 'troubleshooting', points: 2, message: 'Has troubleshooting guidance.', test: t => /(troubleshooting|common errors|debug|logs|support)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditAuditLogDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}
export const auditImportExportDocs = auditAuditLogDocs;
export const auditTestDataDocs = auditAuditLogDocs;

function buildWarnings(text) {
  const warnings = [];
  if (/(audit|event|log)/i.test(text) && !/(actor|action|resource|timestamp)/i.test(text)) warnings.push('Audit log docs should define actor, action, resource, and timestamp.');
  if (/(delete|update|permission|admin)/i.test(text) && !/(immutable|tamper|hash|append-only)/i.test(text)) warnings.push('Compliance-focused audit logs should explain integrity or tamper evidence.');
  if (/(email|ip address|token|password|user agent)/i.test(text) && !/(PII|redact|masked|sensitive)/i.test(text)) warnings.push('Audit log docs should explain PII and secret redaction.');
  if (/(export|download)/i.test(text) && !/(permission|role|admin|scope)/i.test(text)) warnings.push('Audit log export docs should define access permissions.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'event-model': 'Define the audit event schema: event_id, timestamp, actor, action, resource, metadata.',
    'actor-identity': 'Explain user, API key, service account, admin impersonation, and principal fields.',
    'action-taxonomy': 'List logged actions and categories such as login, create, update, delete, permission changes, exports.',
    'resource-scope': 'Document resource IDs, tenant/workspace/org scope, and cross-tenant boundaries.',
    retention: 'State retention duration, archive, purge, and deletion behavior.',
    'filtering-pagination': 'Show date filters, actor/action/resource filters, sorting, cursor pagination, and limits.',
    'export-api': 'Document audit log export formats, bulk download, and signed URL behavior.',
    integrity: 'Explain immutable/append-only storage, hash chains, signatures, or tamper-evidence guarantees.',
    'privacy-redaction': 'Document redacted fields, PII handling, secret masking, and what metadata is safe to log.',
    permissions: 'Explain roles/scopes required to view and export audit logs.',
    correlation: 'Include request_id, trace_id, IP address, and user agent correlation fields.',
    examples: 'Add curl/JSON examples for listing, filtering, and exporting audit events.',
    'latency-completeness': 'State event delivery latency, eventual consistency, and backfill behavior.',
    troubleshooting: 'Add common missing-event, permission, and export troubleshooting tips.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-audit-log-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
