# Demo monitor plan

These are proposed workshop guardrails, not production SLOs. Start with the live fields and ingest settings. Confirm JSON `route`, `status`, `cohort`, `duration_ms`, service, environment and trace correlation are searchable. Create a numeric measure for `duration_ms` before using the latency monitor. Excluding these logs from indexes can prevent log monitors from evaluating them.

1. Error count: **more than 2 failed /get requests in 5 minutes**. This is an absolute count chosen to trigger with the small demo load. It does not mean a 2% error rate.
2. Latency: **p95 duration_ms above 500 ms in 5 minutes**. The fixture intentionally adds 60 ms I/O. Calibrate the threshold after a baseline, separately considering cold starts. This guardrail needs the numeric log measure and sufficient traffic.
3. Traffic: while the bounded traffic generator is running, **fewer than 1 completed /get request in 5 minutes** signals missing app traffic or telemetry. Enable this only for rehearsal/workshop windows. Missing telemetry is not healthy service proof.

Use `core,apm,alerting,feature-flags` with Datadog MCP. Write access also needs organization MCP Write Access, `mcp_write`, and resource permissions. Current connector tools available to this Codex session may be read-only even if Antigravity's toolsets support writes. Discover and validate before claiming creation. No monitor is created merely by saving these files.

Ask the agent to create the error monitor from `get-errors.json`, validate the query, then return its actual URL and ID. For latency and traffic, inspect actual logs first, derive the correct measure/query with the connected tools, validate, then create. Reuse an existing matching service/env/name monitor if present. No notification handles are embedded here.

Rehearse alert and recovery: send at least three cold requests on `lab3-bug`, confirm the error monitor enters Alert, then deploy an approved fix revision and verify successful traffic and recovery after the old errors leave the five-minute window. Compare control and canary, test response equality, and exercise flag off. A monitor catches a failure; it cannot guarantee the service will never break.
