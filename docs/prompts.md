# Presenter prompts

## Build — 9-minute session

Use the portable prompt below in a fresh exercise folder. It creates its own catalog and generated food-photo assets, so no pre-existing `data/snacks.json`, `AGENTS.md` or verification skill is required. It uses the cream/orange photo-card direction inspected at `http://127.0.0.1:3000/`. Exact images can vary between agents. The workshop keeps `all`, `savory`, `sweet` and `drinks` for compatibility with the later cache and Datadog exercises.

In Antigravity, optionally invoke `/plan /grill-me` before the prompt. In Codex, paste the plain-language prompt as written. The planning/review instruction is already inside it.

```text
Build Snack Quest, a polished snack-discovery web app. This prompt must work in an empty project: create the sample data and image assets yourself. If this folder already contains code or project instructions, inspect and reuse them without overwriting unrelated work. Do not assume any starter files exist.

First propose a short implementation plan, API contract, edge cases and verification checks. Ask only about decisions that would materially change the result. Wait for my review before implementation.

After approval:

1. Use Node.js 22, Express and plain HTML/CSS/JavaScript. Create a fictional catalog in data/snacks.json with nine items: three savory snacks, three sweet snacks and three drinks. Include name, country, short description, category, tags and a local image path. Invent reasonable demo content. Keep the catalog immutable during requests. Start with a simple uncached lookup.

2. Use your image-generation tool to generate appetizing food photos for the catalog. Save actual generated image files under public/images and connect them to the cards. Use a cohesive style: soft natural daylight, neutral ceramics, linen or a warm kitchen setting, landscape crops, no text or watermarks. Generate these assets during development; the running app should serve static local files and need no AI API key. Do not substitute emoji, gradients or remote image links. If image generation is unavailable, say so before choosing an alternative.

3. Design a warm cream page with a large “Snack Quest” heading, a small “Global Pantry Explorer” label, burnt-orange actions and rounded white snack cards. Use generous spacing, subtle borders/shadows, category badges and tags. Show three card columns on desktop, two on tablet and one on mobile. Photos should have consistent proportions and useful alt text.

4. Add All, Savory, Sweet and Drinks filter buttons with counts. “Surprise me” must select and visibly highlight a random item from the active category. Include loading, empty and request-error states with a retry action. Keep the controls accessible by keyboard.

5. Serve GET /get?category=all|savory|sweet|drinks, returning JSON with items and a server-generated requestId. Invalid categories return 400. Add /api/health. Listen on process.env.PORT, defaulting to 3000 locally. No database, login system or runtime paid API is needed.

6. Add meaningful API/filter tests and an npm test command. Run them, then verify the real browser: every filter, counts, Surprise me staying within its category, loaded photos, reload and mobile layout. Report actual results, any remaining failures and the working local URL. If creating a new project, add a short AGENTS.md with the run/test commands and a focused verification skill.
```

Ask the audience to add one acceptance check before approving the plan. Useful checks: every card loads its generated photo, and Surprise me stays inside the selected category. Generating image assets is part of the build, rather than an app runtime feature. Use the prepared checkpoint if generation exceeds the timebox; it demonstrates the same API/interaction principles with a different visual treatment.

## Ship and connect — 7-minute session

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
