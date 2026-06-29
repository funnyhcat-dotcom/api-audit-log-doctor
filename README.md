# api-audit-log-doctor

A zero-dependency CLI that grades API audit log documentation for the details security, compliance, and enterprise buyers expect.

```bash
npx api-audit-log-doctor docs/audit-logs.md --min-score 85
```

## Checks

- Event schema: actor, action, resource, timestamp, event ID
- Actor identity: users, API keys, service accounts, impersonation
- Action taxonomy and resource/tenant/workspace scope
- Retention, archive, purge, and deletion policy
- Filtering, sorting, cursor pagination, limits
- Export formats and signed download behavior
- Tamper evidence: immutable logs, hash chains, signatures
- PII/secret redaction and safe metadata
- Roles/scopes required to read or export logs
- Request IDs, trace IDs, IP address, user agent
- Concrete API examples
- Latency, eventual consistency, backfill
- Troubleshooting guidance

## Usage

```bash
api-audit-log-doctor README.md
api-audit-log-doctor docs/audit-logs.md --min-score 90
api-audit-log-doctor docs/audit-logs.md --json
```

Exit code is non-zero when the score is below the minimum, so it works in CI.

## CI

```yaml
- run: npx api-audit-log-doctor docs/audit-logs.md --min-score 85
```

## Local development

```bash
npm install
npm run check
```

## License

MIT
