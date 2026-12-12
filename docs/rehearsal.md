# Rehearsed demo — 13 December 2026

## Start here

This is a 60-minute guided demo with three short exercises. Use the working repair URL for the Build preview, then switch to the main URL for the intentional failure. Antigravity builds the app; the app itself makes no model calls.

| Purpose | URL / state |
| --- | --- |
| Intentional failure | https://snack-quest-327183898205.asia-southeast1.run.app/ |
| Working repair checkpoint | https://repair---snack-quest-n4ow3sy4fq-as.a.run.app/ |
| Prepared advanced repair PR, open and unmerged | https://github.com/justbanggg/antigravity-demo/pull/1 |
| Native presentation | https://docs.google.com/presentation/d/1UgfYrA90x5_qGyPPa6mxCrW7RYeHmZR4-jvkSbbnYmA/edit |

Cloud project `mcse-sandbox`, region `asia-southeast1`, service `snack-quest`. Main traffic is on broken revision `snack-quest-00012-rol`, code version `2f63938`. The repair tag serves `snack-quest-00014-lah`, code version `9b105d9`. Both are public. The deploy script preserves existing environment variables and explicitly permits public invocation for this isolated demo.

## The obvious bug

All, Sweet and Drinks return HTTP 500 with `CATALOG_CACHE_MISS`; Savory returns 200 because it was prewarmed. The cache assumes an entry is present instead of loading a missing entry. The explicit `CatalogCacheMissError` makes this teaching fixture visible in the page, RUM error, top backend request span, cache span and structured log. The stack points to `src/catalog.cjs:18:21`. The error panel includes **Open backend trace** and **Find matching log**.

## RUM → trace → log → Replay

RUM application **Snack Quest DevFest**, ID `86367e39-c320-4389-be58-972ccdd108de`. Frontend service `snack-quest-web`, backend `snack-quest`, environment `devfest`. SDK 7.21.0 is self-hosted, including Replay chunks. Browser public configuration contains a client token, never the server API/application keys. Sessions, Replay and tracing are sampled at 100% for this small demo; inputs are masked and no named user identity is set.

The initial `/get` fetch now waits for RUM readiness (bounded to three seconds). Only same-origin `/get` requests are allowed for tracing. Do not use the initial HTML navigation or unrelated assets to demonstrate backend correlation. A localhost proxy uses a different browser origin; use the public demo URL for the verified journey.

Verified at 04:18 HCMC on 13 December (21:18 UTC on 12 December):

- [Failed All RUM resource](https://bang.datadoghq.com/rum/explorer?query=%40application.id%3A86367e39-c320-4389-be58-972ccdd108de+%40session.id%3Ab33fcc3d-3639-4938-abb2-8ba0d1402ec0&from_ts=1797110160000&to_ts=1797110400000): HTTP 500, trace `14167492504864314402`.
- [Backend trace](https://bang.datadoghq.com/apm/trace/14167492504864314402): browser span ID `6485571338732169839` equals backend request parent ID `6485571338732169839`. Root request and cache span have the explicit error and stack.
- [Matching error log](https://bang.datadoghq.com/logs?query=service%3Asnack-quest+env%3Adevfest+%40request_id%3Ae317042f-6fd8-4349-be82-434cc82e1ca8&from_ts=1797110160000&to_ts=1797110400000): same trace ID; request `e317042f-6fd8-4349-be82-434cc82e1ca8`; category all; code `CATALOG_CACHE_MISS`; version `2f63938`.
- [Session Replay](https://bang.datadoghq.com/rum/replay/sessions/b33fcc3d-3639-4938-abb2-8ba0d1402ec0): recording is available and opens in the player. Session `b33fcc3d-3639-4938-abb2-8ba0d1402ec0`.
- [Sweet failure](https://bang.datadoghq.com/apm/trace/18418874213950805279), request `afcf4e77-2b6e-4933-a477-a371994a47ae`, 04:19:38 HCMC.
- [Drinks failure](https://bang.datadoghq.com/apm/trace/11043165601173295518), request `fccfcef7-e3ba-45d3-8505-1d0ed001593b`, 04:19:41 HCMC. RUM browser span `4240936982865123436` is the backend parent. Same error, distinct request.
- [Healthy Savory browser trace](https://bang.datadoghq.com/apm/trace/14806969124981831903), from the earlier 04:03 rehearsal: 200, cache hit.

Use those fixed windows for saved evidence. For a fresh last-15-minute investigation, reload the public app, click Savory, Sweet and Drinks, then allow ingestion time. Match IDs, rather than merely comparing timestamps. Clock skew can affect the visual alignment of browser and backend spans.

## Core Fix story — reproduce, investigate, fix, verify

Use two short prompts from docs/prompts.md. Review the diagnosis before asking for the code change. Demonstrate a first-request regression test, all four filters and a successful linked backend request. Skip flag setup and monitor creation. Show one existing error alert only if time allows.

The prepared PR #1 is an older advanced checkpoint that also includes flag code. It is not output from the new short prompt. In the main session, review its catalog correction and regression tests only. The ordinary browser repair checkpoint uses the safe baseline; use the regression test to prove the optimized missing-entry path.

## On-stage investigation

1. Open the main URL. Read the visible error code, category and request ID.
2. Click Savory, then Sweet and Drinks. Confirm one healthy and multiple failing requests.
3. In RUM Explorer, filter `@application.id:86367e39-c320-4389-be58-972ccdd108de @type:resource @resource.url_path:/get`. Select the current time window. Open a failed resource and follow its trace.
4. On `GET /get`, show the error stack and `request.id`. On `catalog.cache`, show `cache.hit:0`.
5. Open the trace's Logs tab or use the page's matching-log link. Match trace ID and request ID. Show the log's `error_code`, `err.stack` and category.
6. Return to the RUM session and open Replay. Explain the user action and visible failure.
7. Give Antigravity the diagnosis prompt below. Compare observations before editing.

## Optional advanced follow-up — flag and recovery

Boolean server flag `get-optimization-v2`, ID `544e9230-e35a-462f-bc26-f74c9f351e5c`, environment **DevFest Workshop** (`devfest`). Default false. Only synthetic targeting key `canary` receives true. On the repair revision, flag off/unavailable selects the safe uncached baseline; canary true selects the repaired cache. The ordinary browser UI uses control/baseline. A query parameter does not change the cohort: use the `x-demo-cohort: canary` request header or the traffic script.

```sh
curl -sS 'https://repair---snack-quest-n4ow3sy4fq-as.a.run.app/get?category=sweet' -H 'x-demo-cohort: canary'
npm run traffic -- https://repair---snack-quest-n4ow3sy4fq-as.a.run.app 3
```

Verified latest deployment: all four categories returned 200 for control/baseline and canary/optimized (`TARGETING_MATCH`). All 10 local tests pass. The deliberate bug remains active at the main URL. The PR is open and unmerged. Turning off the flag only controls the repaired revision; it cannot repair the deliberately broken revision.

## Optional operational resources and permissions

- [Error monitor 353925786](https://bang.datadoghq.com/monitors/353925786): more than two `/get` error logs in five minutes. It includes all demo revisions. Intentional broken traffic can keep it Alert while the repair is healthy. Stop broken traffic or scope the review to the repair version; allow the window and evaluation delay before claiming recovery.
- [Latency monitor 353926001](https://bang.datadoghq.com/monitors/353926001): service p95 request latency above 500 ms over five minutes. The simulated 60 ms catalog load is a teaching delay, not a production benchmark or SLO.
- Verify traffic is still arriving. A quiet error monitor alone does not prove health. No external recipients are configured.

MCP supplied the read investigation. This chat's connector lacks monitor/flag write actions; those resources were created through the authorized Datadog API. The core demo needs Datadog read access via `core`, `rum` and `apm`; GitHub access handles the PR. Optional monitor/flag writes require their own toolsets and permissions. Do not claim an unavailable live MCP write. GitHub access is separate.

## Presenter preflight and cleanup

Rehearse Antigravity generation once, review the plan policy, open the app/RUM/Replay/trace/log/PR tabs (the prepared error monitor is optional), and verify both URLs. Use prepared checkpoints if generation or deployment exceeds its timebox. The deck has spoken notes, actions, expected results, transitions and fallbacks on all 31 content slides.

Runtime identity `snack-quest@mcse-sandbox.iam.gserviceaccount.com` reads only the dedicated telemetry secret; the administration key is not mounted or granted to runtime. After the workshop, reduce minimum instances/always-allocated CPU or remove the isolated service, and retire demo monitors/retention as appropriate. The current warm-instance setup incurs cloud cost.
