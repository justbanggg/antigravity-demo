# Presenter prompts

## Build — 9-minute session

Start with an empty exercise folder and the supplied fictional `data/snacks.json`, `AGENTS.md`, and verification skill. The finished checkpoint is for fallback. This reference implementation was built and tested in Codex; generating it live in Antigravity is a separate rehearsal.

```text
/plan /grill-me
Build Snack Quest, a fun snack picker for DevFest HCMC. Read @AGENTS.md
and @data/snacks.json. Use Node.js 22, Express, and plain HTML/CSS/JS.
Serve a responsive page with category buttons, snack cards, and Surprise me.
GET /get?category=all|savory|sweet|drinks returns the matching fictional snacks.
Invalid categories return 400. Add /api/health. Keep the JSON file immutable.
Use accessible buttons, a visible loading state, and a helpful request error.
No database, authentication system, Gemini API, or paid external API.
First propose files, API contract, edge cases, tests, and browser verification.
Wait for my review. After approval, implement and run npm test. Open the real
browser at desktop and mobile widths, click every filter and Surprise me,
reload, and report the evidence and any remaining failures.
```

Ask the audience what the agent should clarify. Suggested decision: should Surprise me select a random item within the active category? Yes. Comment on the plan if it proposes a database or puts a server key in browser code.

## Ship and connect — 9-minute session

```text
/plan
Prepare this app for Google Cloud Run in mcse-sandbox, asia-southeast1.
Use one container for UI and API, the existing Dockerfile, and a dedicated
snack-quest runtime service account. Build with Cloud Build and Artifact Registry.
Instrument Node before Express loads. Use Datadog serverless-init, JSON logs,
and service=snack-quest, env=devfest, version=the commit SHA. Read the current
official Cloud Run and Datadog docs. Inject DD_API_KEY from the existing
Secret Manager secret, never print it. Keep the explicitly public demo service public. Add the existing browser RUM
configuration and self-hosted Replay assets. Trace only same-origin /get.
Keep server secrets out of browser configuration and wait for RUM readiness
before the initial fetch. Verify browser resource → backend trace → matching log. Explain IAM prerequisites,
cost controls and rollback. Show the deployment plan and commands for review.
Then deploy the approved baseline and prove /api/health and every /get category
work. Generate requests and verify correlated logs and multiple APM traces.
```

## Introduce the bug on the isolated demo service

```text
On a demo branch only, optimize /get with an in-memory category cache.
Prewarm only savory and intentionally assume every cache key exists.
Keep the existing warm-path tests unchanged. Show that they still pass.
Deploy only this demo revision, generate mixed-category traffic, and keep
the known-good baseline revision available for rollback. Do not touch
other services or environments. Tell me exactly which categories now fail.
```

For a reliable stage transition, use `lab3-bug`. The requested intentional defect is already implemented there. It is a teaching artifact, never a production recommendation.

## Diagnose with Datadog MCP

```text
Use Datadog MCP for Snack Quest in devfest during the last 15 minutes.
Start with a failed RUM /get resource in application 86367e39-c320-4389-be58-972ccdd108de.
Follow its trace ID into backend APM and the matching log. Verify the browser
span ID equals the backend parent ID, and match the log's trace/request IDs.
Compare healthy Savory and two failing cold categories. Inspect root request
and cache spans, error code CATALOG_CACHE_MISS, error stack and source line.
Return linked RUM event, Replay session, trace and log evidence, exact IDs,
versions and time window. Use aggregates for totals and trace samples to
explain individual requests. Separate observations from hypotheses. Explain
the cause before editing. Do not expose secrets or unrelated telemetry.
```

## Fix with a PR, Datadog flag and monitors

```text
Make a PR to fix the /get optimization but gate it under a Datadog feature
flag and create a monitor to make sure that the fix does not break the service.

Use justbanggg/antigravity-demo and the lab3-bug base. Use Boolean flag key
get-optimization-v2 in devfest with Server distribution. False, missing,
not-ready or failed evaluation must select the known-good uncached baseline.
True selects the repaired cache, including cold-cache fallback. Never ship
the known-broken cache as the flag-off path. Start with only the synthetic
canary cohort enabled. Add failing regression tests for every valid cold
category, warm hits, response equality, flag off and unavailable. Preserve
existing assertions. Run all tests and verify the browser.
Through Datadog MCP, validate then create a scoped /get error monitor and
latency guardrail, with a traffic/no-data check. Discover actual tools and
fields first. Check for an existing matching demo monitor before creating.
Keep notifications inside the demo unless I supply a recipient. Put the
monitor IDs, live evidence, flag behavior and rollback steps in the PR.
Open the PR without merging. Do not deploy or enable the repair before review.
```

## Capture the lesson

```text
/learn Always cover cold and warm cache paths. A feature flag's off and
unavailable states must select a known-good implementation. Propose a lean
project rule or update the existing verification skill for my review.
```
