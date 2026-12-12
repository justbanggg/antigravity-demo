# Snack Quest — Build, Ship, Fix

A small HCMC snack picker used to teach Antigravity and evidence-based debugging. Browse cards, choose All/Savory/Sweet/Drinks, or click Surprise me. Node.js 22, Express and plain browser JavaScript serve one UI and API. The prepared checkpoint uses emoji cards; the fresh Build prompt asks for generated photos.

## Run locally

```sh
npm ci
DD_TRACE_ENABLED=false npm start
```

Open http://127.0.0.1:3000/ . Stop the server before changing branches. `npm test` runs the branch's checks.

## Checkpoints

`main` and `lab1-done` use the known-good uncached baseline. `lab3-bug` uses a cache prewarmed only for Savory: All, Sweet and Drinks fail with `CATALOG_CACHE_MISS`. `lab3-done` directly repairs the cache: a missing category loads before being read. The PR adds regression coverage for all cold categories, repeat requests, response equality and mutation protection. There are no flag SDKs, cohorts or flag states in this flow.

## Public demo links

- Intentional bug: https://snack-quest-327183898205.asia-southeast1.run.app/
- Working repair: https://repair---snack-quest-n4ow3sy4fq-as.a.run.app/
- [Review the unmerged fix PR](https://github.com/justbanggg/antigravity-demo/pull/1)
- [Prompts](docs/prompts.md), [rehearsal and evidence](docs/rehearsal.md), [Datadog setup](datadog/README.md)

## Google Cloud and Datadog

Project `mcse-sandbox`, region `asia-southeast1`, public service `snack-quest`. One container serves UI and API, with Datadog serverless-init, `dd-trace` and JSON logs. RUM and Session Replay use the self-hosted Browser SDK. The browser client token is public configuration; server API/application keys stay in Secret Manager. The runtime only needs the telemetry API key.

The deployment script reads `PROJECT_ID`, `REGION`, `DD_SITE`, pinned `DD_SECRET_VERSION`, and optional `DD_RUM_APPLICATION_ID` / public `DD_RUM_CLIENT_TOKEN`. For a repair preview set `DEMO_STATE=repair DEPLOY_NO_TRAFFIC=true DEPLOY_TAG=repair`. It preserves public access and existing env configuration. Keep main traffic on the known broken revision during the workshop; the repair tag is separate. Do not merge/promote a fix automatically. For rollback use a known-good baseline revision, not `lab3-bug`.

The demo keeps one instance warm and CPU allocated for reliable telemetry, with at most two instances; reduce or remove it after the session. Do not treat the simulated 60 ms catalog load as a production performance benchmark.

Antigravity Datadog setup: install the plugin, run `/ddsetup`, restart the MCP server, sign in, then enable `core`, `rum`, `apm` with `/ddtoolsets`. Verify read access before the talk. GitHub access is separate. The workshop uses two short prompts: investigate with linked RUM/APM/log evidence, then make a tested fix and open a PR. No monitor/flag write permission is needed for that flow.

```sh
npm run traffic -- https://snack-quest-327183898205.asia-southeast1.run.app 3
npm run traffic -- https://repair---snack-quest-n4ow3sy4fq-as.a.run.app 3
```

Each round sends one request per category. Inspect distinct traces, exact version and time window. One repair-only `/get` error monitor is prepared; see `datadog/README.md`. A healthy `/api/health` alone does not establish `/get` correctness.

Official references: [Cloud Run](https://cloud.google.com/run/docs/deploying-source-code), [Datadog Cloud Run Node](https://docs.datadoghq.com/serverless/google_cloud_run/containers/in_container/nodejs/), [RUM correlation](https://docs.datadoghq.com/tracing/other_telemetry/rum/), [MCP setup](https://docs.datadoghq.com/mcp_server/setup/).
