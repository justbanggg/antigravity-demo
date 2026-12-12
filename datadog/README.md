# Datadog setup for the simplified Fix demo

The core demo uses RUM, Session Replay, backend traces and correlated JSON logs. It uses no feature flags or cohorts. In Antigravity enable `core`, `rum` and `apm`, verify read access, and use GitHub access separately for the PR. Interactive MCP App views require the Antigravity App and compatible tools; CLI/IDE clients return text.

## One prepared error alert

[Monitor 353925786](https://bang.datadoghq.com/monitors/353925786) watches more than **2 `/get` error logs in 5 minutes** on `service:snack-quest env:devfest @demo_state:repair`. This is a small-demo count, not an error percentage or a production threshold. The definition is in `get-errors.json`. Deployment sets `DEMO_STATE=repair`, and the logger writes `demo_state` on every record. Intentional bug traffic is excluded.

No recipients are configured. Verify successful requests are arriving too: a zero error count alone does not prove the app is working. Allow the five-minute window and evaluation delay. There is no automatic rollback.

The older latency monitor 353926001 is outside this workshop flow. Its description is updated to remove the obsolete flag instructions. Do not demonstrate it or add alerting/feature-flags toolsets for the core session.

## Correlation checklist

Open a failed browser `/get` resource → View trace → matching log. Match the trace and request IDs, then compare healthy Savory and failing Sweet/Drinks requests. On the repaired URL, first and repeated requests must return the correct cards and 200 responses, with a cache-load span on a cold entry and a cache hit afterward. Browser Session Replay remains enabled with masked inputs. Keep the API/application keys server-side.

The connected Datadog tools provide reads. Monitor updates use the authorized Datadog API through the administration secret in Secret Manager; they are not claimed as live MCP writes. Rehearse the Antigravity connection before presenting.
