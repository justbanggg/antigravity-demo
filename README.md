# Snack Quest

A small DevFest app for **Build → Ship → Fix with Antigravity and Datadog**. Pick a snack category, then click **Surprise me**. The catalog and prices are fictional demo data. The 60 ms catalog delay simulates I/O, not a database benchmark.

See [docs/rehearsal.md](docs/rehearsal.md) for the deployed demo, live Datadog resources, verified trace links and final rehearsal checks. The fix PR remains open.

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm test
DD_TRACE_ENABLED=false npm start
```

Open http://localhost:8080. No Gemini key, database, or Datadog account is needed for the local build track. To send local APM data, run a Datadog Agent separately and enable tracing. Logs on stdout alone are not automatically shipped to Datadog on a laptop.

## Workshop checkpoints

| Branch | Behavior | Purpose |
| --- | --- | --- |
| `main`, `lab1-done` | Safe catalog lookup on every request | Working build |
| `lab3-bug` | Cache optimization assumes every category is warm | Savory returns 200. Sweet, drinks, and all return 500 |
| `lab3-done` | Repaired optimization behind `get-optimization-v2` | Flag off or unavailable uses safe baseline. Flag on handles cold and warm cache |

Stop the running server before switching branches, run `npm ci`, then restart. Warm state belongs to one process and disappears on restart or a new Cloud Run instance. The bug branch deliberately has only warm-path coverage. The fix PR adds cold-cache, equality, flag, and HTTP regression tests without removing assertions.

## Antigravity prompts

Read [docs/prompts.md](docs/prompts.md). Keep `AGENTS.md` short. Use `/plan /grill-me` when you want an interview and a plan to review. Run the `verify-snack` skill after changes. Review the actual diff and test output. End the repair session with `/learn` and review the proposed rule before saving it.

## Deploy to Google Cloud

Target: `mcse-sandbox`, region: `asia-southeast1`. One public demo Cloud Run service serves the UI and API. `gcloud run deploy --source=.` builds the supplied Dockerfile with Cloud Build and stores the container in Artifact Registry. Datadog `serverless-init` wraps Node and sends JSON logs and APM traces. Datadog flag configuration loads separately into the server SDK.

An administrator/deployer must first enable Cloud Run, Cloud Build, Artifact Registry, Secret Manager, and IAM APIs, and have the required source-deployment roles. Create a dedicated `snack-quest` runtime service account. Grant it Secret Manager Secret Accessor **on the single demo secret**, not the whole project. Store a Datadog ingest API key in `snack-quest-dd-api-key` using the Google Cloud console or secure stdin. Never put it in this repo, a prompt, a slide, or a command argument. No Datadog application key belongs in the app.

```sh
export PROJECT_ID=mcse-sandbox REGION=asia-southeast1
export DD_SITE=datadoghq.com  # Replace with the site of your actual organization
export DD_SECRET_VERSION=1   # Use the numeric version you created
bash scripts/deploy.sh
gcloud run services proxy snack-quest --project=mcse-sandbox --region=asia-southeast1 --port=8081
```

The isolated workshop service is public. Use the deployed URL for RUM correlation; the local proxy is optional for backend-only requests. If adapting this project to a private service, the traffic script supports `DEMO_ID_TOKEN` without printing it.

The demo keeps one instance warm and CPU allocated for telemetry and flag polling, with a maximum of two instances. This incurs cloud cost while running. After the workshop, scale minimum instances to zero or remove this isolated demo service. The Dockerfile uses Datadog's supported major `serverless-init:1` tag. Pin a tested image digest for an immutable production deployment.

## Datadog setup

1. Install the official Datadog Antigravity plugin from Marketplace, or run `agy plugin install datadog@antigravity-plugins-partners`.
2. Run `/ddsetup`, choose the site that matches your account, restart `datadog-antigravity`, and complete OAuth sign-in.
3. Use `/ddtoolsets` for `core`, `rum`, `apm`, `alerting`, and `feature-flags`. Restart after configuration changes. CLI has text tool results. MCP Apps render interactive views in the Antigravity App on supported versions.
4. Verify read access to logs/traces and write access to monitors/flags. Missing write tools can reflect organization MCP Write Access, `mcp_write`, underlying product permissions, selected toolsets, or OAuth scopes. GitHub PR creation requires GitHub access separately.
5. On `lab3-done`, create a Boolean flag **key** `get-optimization-v2`, enable Server distribution, configure environment `devfest`, and keep the default false. Target `targetingKey=canary` to true first. The traffic generator supplies only the synthetic cohorts `control` and `canary`. The browser uses control. Use `x-demo-cohort: canary` or the supplied traffic script to demonstrate flag-on without changing the default cohort.

The real server uses `dd-trace` 6.28.0 and OpenFeature 1.23.0. It evaluates flags locally after fetching configuration from Datadog. Provider delay or failure returns the safe false value. `FEATURE_FLAGS_MODE=local LOCAL_FLAG_ENABLED=true` is an explicitly labeled local rehearsal override and the server rejects it on Cloud Run.

## Produce and inspect multiple traces

```sh
npm run traffic -- http://localhost:8081 10
```

This produces 80 requests: four categories × two synthetic cohorts × ten rounds. Scope every query to `service:snack-quest env:devfest`, the actual version, and the exact rehearsal time window. Show at least three distinct trace IDs: healthy warm savory on the bug revision, failing cold sweet on the bug revision, and recovered cold sweet on the fix revision. Also compare a warm optimized trace. Trace IDs must come from live data, never from diagrams or invented examples.

JSON logs include request ID, category, cohort, result, status, and duration. Pino receives Datadog trace correlation fields while tracing is active. APM includes `snack.select`, `catalog.cache` and simulated `catalog.load` spans. This is a single-service trace with internal spans, not a distributed microservices demo. The SDK instruments HTTP and Express automatically, but explicit spans explain the cache work.

Use `service:snack-quest env:devfest @route:"/get" status:error` in Logs, then open its correlated trace (the processed trace ID appears as `trace_id`). Use `service:snack-quest env:devfest resource_name:"GET /get" status:error` in Trace Explorer; confirm the live root resource field first. `DD_TRACE_SAMPLE_RATE=1` controls SDK sampling for this small demo. Ingestion and retention settings can still affect searchability. Cloud Run logs visible in Google Cloud do not prove Datadog ingested or indexed them.

## Monitors and safe rollout

See [datadog/README.md](datadog/README.md) for monitor definitions, checks, and a deliberate alert/recovery rehearsal. A quiet monitor alone does not prove safety. Generate traffic, test response correctness, compare cohorts and latency, and verify both alert and recovery. Flag off selects the known-good baseline on the fix revision. Rolling back to the bug revision would restore the defect, so use the earlier baseline revision for a deployment rollback.

## Sources

Official docs checked December 13, 2026:

- [Antigravity planning](https://antigravity.google/docs/plan/), [design interview](https://antigravity.google/docs/commands/grill-me/), [learning](https://antigravity.google/docs/commands/learn/)
- [Rules](https://antigravity.google/docs/rules/), [skills](https://antigravity.google/docs/skills/), [context](https://antigravity.google/docs/learn/context-and-tokens/), [model choice](https://antigravity.google/docs/models/)
- [Datadog MCP setup](https://docs.datadoghq.com/mcp_server/setup/), [toolsets](https://docs.datadoghq.com/mcp_server/tools/)
- [Cloud Run Node instrumentation](https://docs.datadoghq.com/serverless/google_cloud_run/containers/in_container/nodejs/), [Node feature flags](https://docs.datadoghq.com/feature_flags/server/nodejs/)
- [Cloud Run source deployments](https://docs.cloud.google.com/run/docs/deploying-source-code), [service identity](https://docs.cloud.google.com/run/docs/securing/service-identity), [secrets](https://docs.cloud.google.com/run/docs/configuring/services/secrets)

## Browser RUM and backend correlation

The app self-hosts the pinned Datadog Browser RUM SDK. Set `DD_RUM_APPLICATION_ID` and the **public browser client token** `DD_RUM_CLIENT_TOKEN` to enable it. These values are different from `DD_API_KEY` and the administration application key, which never belong in browser code. Without RUM configuration the app still runs.

The browser service is `snack-quest-web`; backend service is `snack-quest`, both in `devfest` with the deployment commit version. Only same-origin `/get` requests receive tracing headers. RUM records views, button interactions, fetch resources and handled selection errors. Session Replay is enabled for 100% of sampled demo sessions, inputs are masked, and the app sends no named user identity. The demo uses 100% session/trace sampling for its small traffic volume.

In RUM Explorer, find the failed `/get?category=sweet` resource, open its APM trace, then inspect the correlated backend log. Use the resource's actual trace ID; a matching timestamp alone does not prove correlation. A handled HTTP 500 appears as a failed resource and a reported error, not an uncaught JavaScript crash. RUM cannot link the initial HTML document to a backend trace; demonstrate a fetch made after SDK initialization.

The cloud demo is intentionally public. `scripts/deploy.sh` preserves public access and accepts optional RUM environment values. See the presenter guide for the broken and repair URLs.

The initial All fetch waits for RUM readiness. On the bug revision the page, backend root span and error log expose `CATALOG_CACHE_MISS`, category, request ID and stack; the page also links directly to the backend trace and matching log. Verified RUM/Replay evidence and exact time windows are in [docs/rehearsal.md](docs/rehearsal.md).
