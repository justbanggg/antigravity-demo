# Presenter prompts

## Build — 9-minute session

Snack Quest helps people choose a snack or drink: browse photo cards, filter the menu, or let **Surprise me** highlight a random visible item. The prompt below defines that user journey before implementation details and asks the agent to create the catalog and generated photos.

The workshop colors explain four prompting roles: **blue = goal and behavior**, **amber = inputs and visual direction**, **red = constraints**, **green = plan and proof**. This is our teaching key, based on [Antigravity’s prompting guide](https://antigravity.google/docs/learn/prompting/). Plan review, a small scope, incremental changes and real browser checks support the guided vibe-coding workflow.

Paste the plain-language prompt into either Antigravity or Codex. In Antigravity, optionally invoke `/plan /grill-me` first. Read and approve the plan before implementation.

```text
GOAL AND USER EXPERIENCE
Build Snack Quest, a responsive web app that helps people choose a snack or drink for their next break. Users browse appetizing photo cards, narrow the menu by category, or let “Surprise me” choose for them.

Show each snack's name, photo, country, short description, category and tags. Add All, Savory, Sweet and Drinks filters with item counts. Selecting a filter updates the visible cards and count. “Surprise me” randomly selects and visibly highlights one currently visible card. Repeated selections are allowed. For example, after selecting Sweet, show only the three sweet items; Surprise me must always highlight one of those three, never a savory snack or drink.

INPUTS AND VISUAL DIRECTION
Create nine fictional catalog items yourself: three savory snacks, three sweet snacks and three drinks. Create any missing data and assets. Inspect existing project instructions and reuse relevant code while preserving unrelated work.

Generate a food photo for each item using your image-generation tool, save the actual files under public/images, and reference them from the catalog. Use consistent landscape crops, soft natural daylight, neutral ceramics and a warm kitchen/linen setting. If image generation is unavailable, tell me before substituting other assets. The app should serve these static local photos without generating images at runtime.

Use a warm cream background, burnt-orange buttons, a large “Snack Quest” heading, a small “Global Pantry Explorer” label, and rounded white cards with generous spacing and subtle borders. Use three columns on desktop, two on tablet and one on mobile. Include useful image alt text and keyboard-accessible controls.

CONSTRAINTS
Use Node.js 22, Express and plain HTML/CSS/JavaScript. Keep the source catalog immutable and start with a simple uncached lookup. GET /get?category=all|savory|sweet|drinks returns JSON containing items and a server-generated requestId. Invalid categories return 400. Add /api/health. Listen on process.env.PORT, defaulting to 3000 locally. Keep this a small app without a database, login system or runtime AI API. Add loading, empty and request-error states with a retry action.

PLAN AND PROOF
Before implementation, ask only essential clarifying questions, propose the files, API contract and acceptance checks, and wait for my review. After approval, build in small steps and check each step before continuing. Add meaningful tests, run npm test, and fix failures without weakening the checks.

Verify in the real browser: All shows 9 items, each category shows 3, filter counts match, Surprise me stays within the active category, every generated photo loads, reload works, and desktop/mobile layouts and error/retry states work. Review the diff and report the actual test/browser results, any remaining failures and the working local URL.
```

During the two-minute exercise, improve one requirement or acceptance check. Then demonstrate those same requirements: All = 9, each category = 3, and Surprise me stays inside the active category. Inspect photo loading, test output, error/retry states, reload and mobile. Use the prepared checkpoint if generation exceeds the timebox; its visual treatment may differ.

Sources: [Antigravity prompting](https://antigravity.google/docs/learn/prompting/), [verification](https://antigravity.google/docs/learn/verification-and-guardrails/), [CLI workflow](https://antigravity.google/docs/cli/best-practices/), and [Lovable’s product-first planning guidance](https://docs.lovable.dev/tips-tricks/chatgpt-app).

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
