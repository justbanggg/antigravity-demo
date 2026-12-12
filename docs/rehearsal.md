# Rehearsed demo resources

Verified 13 December 2026. This is a prepared reference implementation built and tested in Codex. Run the supplied prompts once in your actual Antigravity installation before presenting.

## Cloud deployment

Current presentation starting state: open the main public URL, then click Savory (works) and Sweet/Drinks/All (fail). Use branch `lab3-bug` in Antigravity to implement the repair. The `repair` tag is the prepared recovery checkpoint. Public invocation applies to tag URLs too. The deployment script retains its original private default; preserve public access explicitly when redeploying.


- Project `mcse-sandbox`, region `asia-southeast1`, public demo service `snack-quest`.
- Default service: https://snack-quest-327183898205.asia-southeast1.run.app
- Intentional bug revision: `snack-quest-00002-xoq`, version `4add27a`; authenticated tag https://broken---snack-quest-n4ow3sy4fq-as.a.run.app
- Repaired revision: `snack-quest-00004-yaq`, version `59ae08a`; authenticated tag https://repair---snack-quest-n4ow3sy4fq-as.a.run.app
- Revision four reuses the repaired container and starts a fresh cache for the cold-request rehearsal. Default traffic now serves the intentional bug so participants can reproduce it at the main URL. The repaired revision remains available under the repair tag. PR #1 remains open and unmerged.
- Runtime identity `snack-quest@mcse-sandbox.iam.gserviceaccount.com` can read the dedicated ingest secret `snack-quest-dd-api-key`. The separate administration key secret is not mounted or granted to the runtime.

```sh
gcloud run services proxy snack-quest \
  --project=mcse-sandbox --region=asia-southeast1 --port=8081
# Open http://localhost:8081; health endpoint /api/health
npm run traffic -- http://localhost:8081 10
```

To access a tagged revision directly, use your Cloud Run identity token in the traffic script's `DEMO_ID_TOKEN` environment variable. Do not paste tokens in chat or committed files. The proxy serves default traffic, so restarting the local server or switching a local branch does not change the cloud deployment.

## Datadog resources

Site `datadoghq.com`, organization https://bang.datadoghq.com.

- Boolean server flag key `get-optimization-v2`, ID `544e9230-e35a-462f-bc26-f74c9f351e5c`.
- Environment **DevFest Workshop**, query `devfest`, ID `d91aabe4-a2f2-4d8f-bffd-de0a6e133315`.
- Default false. Only synthetic targeting key `canary` receives true. Control, including the ordinary browser UI, uses the baseline. Server distribution is enabled. Datadog targeting sees the SDK's targeting key as `id`.
- [Error monitor 353925786](https://bang.datadoghq.com/monitors/353925786): more than two `/get` error logs over five minutes. Observed Alert at 20:02:06 UTC, then OK at 20:07:07 UTC after deliberate failures aged out.
- [Latency monitor 353926001](https://bang.datadoghq.com/monitors/353926001): p95 service request latency over 500 ms across five minutes, using the APM distribution metric in seconds.
- Retention filter **DevFest Snack Quest demo**, ID `qBJNn1KYTWGewlY2qg3yTQ`, scoped only to `service:snack-quest env:devfest`, rate and trace rate 1. Indexing may lag ingestion.
- No external notification recipients. Traffic presence is checked during the bounded load; no always-on low-traffic monitor was created for this intentionally idle service.

MCP supplied the logs and APM investigation. This chat's connector did not expose monitor/feature-flag writes, so these resources were created through the Datadog API with the authorized administration credentials. For the Antigravity live write demo, enable the appropriate toolsets and verify organization MCP Write Access, `mcp_write`, OAuth scopes and resource permissions. Do not claim this API fallback was a successful Antigravity MCP write.

## Evidence to open on stage

Times are UTC on 12 December (add seven hours for HCMC on 13 December). These are actual retrieved full traces, not illustrative IDs. Select a fixed time range for saved evidence; regenerate traffic for a fresh last-15-minutes investigation.

| Case | Trace | Evidence |
| --- | --- | --- |
| Healthy warm savory, bug revision, 20:00:10 | [bf769d847127e4c45d171c9b13154915](https://bang.datadoghq.com/apm/trace/bf769d847127e4c45d171c9b13154915) | HTTP 200; cache.hit=1; no catalog.load |
| Failing cold all, bug revision, 19:52:54 | [2c96f55897fd89d16a93533116b81541](https://bang.datadoghq.com/apm/trace/2c96f55897fd89d16a93533116b81541) | HTTP 500, cache miss, TypeError at catalog.cjs:17:31 |
| Failing cold drinks, bug revision, 19:52:53 | [4efbd9ad4f5d610e6a93533116b81350](https://bang.datadoghq.com/apm/trace/4efbd9ad4f5d610e6a93533116b81350) | Distinct request, same cold-cache failure |

The 80-request bug load produced 20 savory successes and 60 cold-category failures. A 24-request live flag comparison produced 24 successes: control baseline, canary optimized with `TARGETING_MATCH`. Disabling the actual Datadog flag selected baseline; enabling it restored canary optimization. Snack items matched across flag off, flag on and control. A second 24-request run on fresh revision four also succeeded, including the first cold sweet canary request at 62.67 ms and later warm requests under 1 ms. The 60 ms I/O is a fixture, not a production benchmark.

The error monitor recovered from Alert to OK at 20:07:07 UTC. The latency monitor was OK when checked.

The new cold-cache HTTP regression fails with 500 on the bug branch and passes on the fix. All nine local tests pass on the repaired branch. No GitHub Actions success is claimed; GitHub reported no checks for this PR at verification.

## Recovery and workshop cleanup

Use flag off on the repaired revision for an immediate application fallback. For a deployment rollback, redeploy `lab1-done` or use the earlier safe baseline revision. Never roll back to `lab3-bug`. Wait for configuration polling and verify the returned variant; flag changes are not instantaneous.

A quiet error monitor cannot prove healthy traffic. Confirm requests and telemetry, correctness, multiple traces, flag behavior, and the error monitor's Alert → OK transition after old errors leave its window and evaluation delay. The latency threshold is a demo guardrail, not a production SLO.

Before the event: rehearse the Antigravity prompt and plugin, click every browser control, check mobile width and reload, and keep these checkpoints ready. Afterward: reduce minimum instances/allocated CPU or remove the isolated service, and disable workshop-specific monitors/retention as appropriate. The current warm-instance setup incurs cloud cost.
