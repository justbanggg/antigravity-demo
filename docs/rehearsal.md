# Presenter preflight — simplified direct repair

60 minutes, 30 slides, three short exercises. Build starts 14:00, Ship 23:00, Fix 30:00. Slide 12 is a 90-second map of the featured Antigravity workflows. Slide 28 combines the error alert with /learn; slide 29 recaps the session. Installed Antigravity App: 2.39.0.

## Open these first

| Purpose | Link |
|---|---|
| Intentional bug | https://snack-quest-327183898205.asia-southeast1.run.app/ |
| Working repair | https://repair---snack-quest-n4ow3sy4fq-as.a.run.app/ |
| Tested, unmerged fix PR | https://github.com/justbanggg/antigravity-demo/pull/1 |
| Repair-only error monitor | https://bang.datadoghq.com/monitors/353925786 |

Cloud Run service `snack-quest`, project `mcse-sandbox`, region `asia-southeast1`. Main traffic remains on broken revision `snack-quest-00012-rol`, version `2f63938`. The repair tag serves `snack-quest-00017-kim`, application version `bef1c2b`, with `DEMO_STATE=repair` and `DD_FEATURE_FLAGS_ENABLED=false`. Later repository commits update handoff and default environment settings only. The PR stays open and unmerged; the preview is a prepared demonstration deployment.

## Fresh Antigravity Fix chat
+
+The existing troubleshooting conversation contains older flag-based deployment advice. Its Datadog MCP App view rendered successfully, so the connection is working. Start a fresh conversation in `/Users/bang.truong/Documents/Codex/2026-12-13/https-docs-google-com-presentation-d-3/outputs/snack-quest-live-demo`, the prepared lab3-bug checkout with dependencies installed. Keep the generated Build app separate. Use repository justbanggg/antigravity-demo and base lab3-bug; inspect or update prepared PR #1 instead of duplicating it.
+
+## Five-minute rehearsal

1. Open the working URL. Click All snacks, Savory, Sweet and Drinks, then Surprise me. The prepared emoji fixture has six cards (3/2/1 by category); the fresh Build prompt requests a different nine-item photo fixture.
2. Switch to the main URL. All fails immediately; Savory works; Sweet and Drinks fail with `CATALOG_CACHE_MISS` and request IDs.
3. Open a failed `/get` resource in RUM → View trace → matching log. Use the same trace ID and request ID. Show Replay for that session. The source stack points to the failed cache lookup.
4. Paste the diagnosis prompt, review its evidence, then paste the short fix prompt. In the prepared PR, show the missing-entry load and regression tests. No flags, cohorts or fallback paths are involved.
5. Show the failing regression on `lab3-bug`, then all 10 passing checks on `lab3-done`. Open the working preview and its successful trace. Tests prove cold and repeat correctness; a fresh cold browser trace is linked below.

## Datadog connection and scope

Install Datadog, run `/ddsetup`, restart the MCP server, sign in and enable `core`, `rum`, `apm`. Verify reads before presenting. GitHub PR access is separate. The workshop uses no live Datadog writes. The App can render interactive MCP App views when a tool supports them; CLI/IDE return text. Do not promise a graph before verifying that particular tool.

The browser self-hosts RUM/Replay SDK 7.21.0. API/application keys stay in Secret Manager; the browser client token is public configuration. Same-origin `/get` fetches carry trace context; initial HTML is not the correlation example. Session/Replay/trace sampling is 100% for this small synthetic demo, with masked inputs and no named user identity. Retention/indexing still affect visibility.

Monitor 353925786 now filters `service:snack-quest env:devfest @demo_state:repair @route:"/get" status:error` and alerts on more than two errors in five minutes. The logger supplies `demo_state`. Intentional bug traffic is excluded. No notification recipients or automatic rollback are configured. The optional latency monitor 353926001 has no obsolete flag instructions and is outside the talk. The old `get-optimization-v2` flag is disabled in devfest and absent from current code/dependencies. An archive tag preserves the prior implementation.

Monitor changes were made with the authorized Datadog API; MCP was used to verify the evidence. A quiet error alert does not prove health without successful traffic. Deployment rollback uses a known-good baseline revision, never the intentional bug branch.

## Verified browser, trace, log and Replay evidence

VERIFIED PREFLIGHT — 13 Dec 2026, 05:42 HCMC
Broken Sweet: HTTP 500, CATALOG_CACHE_MISS; trace 11165765988993413515; request 30d99aad-8c0a-45f1-9f5f-af756de4708d.
Broken RUM: https://bang.datadoghq.com/rum/explorer?query=%40application.id%3A86367e39-c320-4389-be58-972ccdd108de+%40session.id%3A94e38357-6927-48ee-814c-7f9a904bd57a&from_ts=1797115065302&to_ts=1797115965302
Broken trace: https://bang.datadoghq.com/apm/trace/11165765988993413515
Broken log: https://bang.datadoghq.com/logs?query=service%3Asnack-quest+env%3Adevfest+%40request_id%3A30d99aad-8c0a-45f1-9f5f-af756de4708d&from_ts=1797115065302&to_ts=1797115965302
Repaired cold All: HTTP 200; cache.hit=0, catalog.load span, no error; trace 7793867120379622056; request eb0e1b6b-8dcf-49e6-942a-b6061c6b84f1.
Repair RUM: https://bang.datadoghq.com/rum/explorer?query=%40application.id%3A86367e39-c320-4389-be58-972ccdd108de+%40session.id%3Ab7852518-b9ab-411e-92ec-a04ec6ba7389&from_ts=1797115065302&to_ts=1797115965302
Repair trace: https://bang.datadoghq.com/apm/trace/7793867120379622056
Repair log: https://bang.datadoghq.com/logs?query=service%3Asnack-quest+env%3Adevfest+%40request_id%3Aeb0e1b6b-8dcf-49e6-942a-b6061c6b84f1&from_ts=1797115065302&to_ts=1797115965302
Repair Replay: https://bang.datadoghq.com/rum/replay/sessions/b7852518-b9ab-411e-92ec-a04ec6ba7389
All four browser filters and Surprise me work. No uncaught page errors. Both RUM sessions report Replay available. The repaired log has demo_state=repair and version bef1c2b. The cache loads directly without any flag selection.


Healthy Savory on the broken revision: https://bang.datadoghq.com/apm/trace/16563392311673554102

Second failing category, Drinks: https://bang.datadoghq.com/apm/trace/16188179452263525925

## Antigravity-specific points to teach

Reviewable plan/walkthrough artifacts, real browser verification, Rules versus Skills, generated image assets, `/swarm` with separate ownership and a verifier, `/learn`, and MCP Apps versus plain tool results are covered. Slide 12 maps /plan, /grill-me, /goal, /boost, /swarm, /teamwork and /run-workflow to different tasks. The Build prompt starts with /plan /grill-me. Slide 28 captures a reviewed /learn improvement; slide 29 summarizes Build, Ship, Fix and continuous improvement. Only planning and the small direct repair are live demonstrations.

Sources: https://antigravity.google/docs/swarm/ · https://antigravity.google/docs/artifacts/ · https://antigravity.google/docs/browser/ · https://antigravity.google/docs/mcp-apps/ · https://antigravity.google/blog/nano-banana-3/

## After the session

Reduce minimum instances/always-allocated CPU or remove the isolated Cloud Run demo and retire the workshop retention settings/alerts. The runtime reads only the telemetry API secret; the administration key is not mounted in the app.

## Live telemetry visibility — 13 December
+
+Both public URLs were verified in RUM and indexed APM spans. Use backend service `snack-quest`, environment `devfest`, and `@http.host` to distinguish the main and repair hosts. RUM uses application `Snack Quest DevFest` (`86367e39-c320-4389-be58-972ccdd108de`) and browser service `snack-quest-web`; filter `@resource.url_host` for each URL. Use the last 15 minutes and remove stale version filters.
+
+The presenter guide now starts with live-view buttons that recompute the current 15-minute window on every click. Historical evidence links remain labeled as saved proof. RUM requires a real browser visit; API-only load generates backend telemetry but no browser session. The intentional main-app errors remain part of the demo.
+
+The scoped APM retention filter now comes first and retains full traces for `(service:snack-quest OR service:snack-quest-web) env:devfest` at 100%. The RUM application's session/error retention filters now have cross-product APM trace retention enabled at 100%, alongside Replay. These workshop-only rates should be reduced after the event. No application behavior or Cloud Run routing change is required for this visibility correction.
+
+