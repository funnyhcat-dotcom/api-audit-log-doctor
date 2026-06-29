# Audit logs API

Audit events use an append-only audit record schema: `event_id`, `timestamp`, `actor`, `action`, `resource`, `tenant_id`, `workspace_id`, `request_id`, `trace_id`, `ip_address`, `user_agent`, and metadata.

Actors may be users, API keys, service accounts, or admin impersonation sessions. The `principal` field identifies the original user when support staff impersonate an account.

Logged action taxonomy includes login, logout, create, updated, deleted, permission changes, billing changes, API token rotation, data export, and failed access attempts. Resources include users, projects, invoices, files, and organization settings.

```bash
curl "https://api.example.com/v1/audit/events?from=2026-01-01T00:00:00Z&to=2026-06-01T00:00:00Z&actor=user_123&action=deleted&limit=100" \
  -H "Authorization: Bearer $TOKEN"
```

Filtering supports date range, actor, action category, resource type, resource_id, tenant, workspace, IP address, and request_id. Results are sorted by timestamp and use cursor pagination with `next_cursor`.

Retention is 7 years for enterprise plans, then archive and purge. Audit logs are immutable and append-only; each record includes a hash linked to the previous event for tamper evidence and integrity verification.

Only organization admins with the `audit_logs:read` scope can view logs. Export requires `audit_logs:export`; exports can be CSV, JSON, or NDJSON and are delivered by a signed URL that expires after 15 minutes.

```bash
curl -X POST https://api.example.com/v1/audit/exports \
  -H "Content-Type: application/json" \
  -d '{"format":"ndjson","from":"2026-01-01","to":"2026-06-01"}'
```

Privacy: passwords, tokens, secrets, and sensitive PII are redacted or masked. Email, IP address, and user agent may appear for security investigations.

Audit events are near real-time but may have up to 90 seconds latency. Backfill jobs repair missing events after regional incidents.

Troubleshooting: use `trace_id` to correlate with API responses, check role permissions for empty results, and contact support with `event_id` for export failures.
