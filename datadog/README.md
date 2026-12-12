# Demo monitors and rollout

Live resources and verified trace links are in [docs/rehearsal.md](../docs/rehearsal.md). These thresholds are workshop guardrails, not production SLOs.

1. **Error count:** [monitor 353925786](https://bang.datadoghq.com/monitors/353925786) alerts on more than 2 failed `/get` requests in 5 minutes. This absolute count triggers with the small demo load; it does not mean a 2% error rate. The exact validated query is in `get-errors.json`.
2. **Latency:** [monitor 353926001](https://bang.datadoghq.com/monitors/353926001) uses `avg(last_5m):p95:trace.express.request{service:snack-quest,env:devfest} > 0.5`. The APM distribution is measured in seconds. This is a service-level guardrail, not an endpoint-only SLO. The fixture intentionally adds 60 ms I/O; calibrate for real workloads and cold starts.
3. **Traffic presence:** check completed requests and telemetry while the bounded generator runs. No permanent low-traffic alert was created for this intentionally idle service. Missing telemetry is not proof of health.

Both monitors were validated and created with no external notification recipients. The deliberate bug triggered the error monitor. To repeat: send at least three cold requests to the authenticated broken revision, inspect Alert, then send successful traffic to the repair and verify recovery after the old errors and evaluation delay pass. Excluding matching logs from indexes can prevent the log monitor from evaluating them.

Use Datadog MCP toolsets `core,apm,alerting,feature-flags`. Write access also needs organization MCP Write Access, `mcp_write`, product permissions and OAuth scopes. The connector available during this build had read-only monitor/flag access; creation used Datadog's API. Discover actual tools before promising an MCP write demo. Saving a JSON monitor definition alone does not create a resource.

Flag `get-optimization-v2` in environment `devfest` is default false and targets only synthetic `canary` to true. Compare control and canary, check response equality, and exercise the real flag off switch. Flag off selects the known-good baseline on the repair revision. A monitor catches a failure; it cannot guarantee the service will never break.
