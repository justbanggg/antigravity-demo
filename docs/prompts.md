# Presenter prompts

## Build — 9-minute session

Snack Quest helps people choose a snack or drink: browse photo cards, filter the menu, or let **Surprise me** highlight a random visible item. The prompt below defines that user journey before implementation details and asks the agent to create the catalog and generated photos.

The workshop colors explain four prompting roles: **blue = goal and behavior**, **amber = inputs and visual direction**, **red = constraints**, **green = plan and proof**. This is our teaching key, based on [Antigravity’s prompting guide](https://antigravity.google/docs/learn/prompting/). Plan review, a small scope, incremental changes and real browser checks support the guided vibe-coding workflow.

Paste the plain-language prompt into either Antigravity or Codex. In Antigravity, start with `/plan /grill-me` as shown below. In other coding agents, omit that command line and use the plain-language body. Read and approve the plan before implementation.

```text
/plan /grill-me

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

## Fix — two short prompts

Use `lab3-bug` for the intentional defect. Generate fresh traffic, review the diagnosis, then paste the repair prompt in the same conversation. Datadog needs read access through `core`, `rum`, `apm`; GitHub access is separate. No flag or monitor write permissions are needed.

### 1. Investigate

```text
In Snack Quest, Savory works but Sweet and Drinks fail.
Use Datadog MCP in devfest for the last 15 minutes.
Follow a failed browser request to its trace and log.
Compare it with a working Savory request.
Explain the cause with evidence links. Do not edit yet.
```

Copy the request ID from the error panel if the agent needs a precise starting point. Open one returned evidence link and review the cause before proceeding.

### 2. Make a tested fix

```text
Fix the /get category errors using the diagnosis above.
Add a test that reproduces the failure.
Make the smallest fix and run all tests.
Check all four filters in the browser.
Open a PR explaining the cause, change and test results.
Wait for my review before merging or deploying.
```

PR #1 now matches this direct repair. Only `src/catalog.cjs`, `test/cache.test.cjs` and `test/cold-cache.test.cjs` differ from the bug branch. The regression fails with 500 on the bug; all 10 repair tests pass. The working preview runs the repaired cache directly. For browser verification, the prepared fixture has six cards: 3 Savory, 2 Sweet and 1 Drink. The fresh Build prompt uses nine generated-photo items; do not confuse those two fixtures.

### Optional: show one prepared error alert

Monitor 353925786 watches `/get` errors on `@demo_state:repair`. Deliberate broken traffic is excluded. Its threshold is more than 2 error logs in 5 minutes; check successful traffic too. Skip live alert creation and the older latency monitor.

## Capture the lesson

```text
/learn Propose one short project rule: verify the first request to an unloaded
category and repeated requests after cache changes. Put detailed steps in the
verification skill. Show me the proposed diff before saving.
```

## Optional Antigravity example — /swarm

Use it for independent tasks with clear file ownership and a verifier. Preview workers consume more quota; keep the small cache repair single-agent.

```text
/swarm Improve Snack Quest: one worker owns public/ for mobile layout;
another owns test/ for API checks. Keep file ownership separate. Have a verifier
run tests and browser checks. Report evidence before completion.
```

Sources: [Swarm](https://antigravity.google/docs/swarm/), [artifacts](https://antigravity.google/docs/artifacts/), [browser tools](https://antigravity.google/docs/browser/), [MCP Apps](https://antigravity.google/docs/mcp-apps/).
