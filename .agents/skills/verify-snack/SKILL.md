---
name: verify-snack
description: Verify Snack Quest after changes to /get, or caching.
---
Run npm test. Check /get for all, savory, sweet, drinks and invalid categories.
On the fix branch, clear the cache before each category. Compare first and repeated response data with the baseline.
Use the browser at desktop and mobile sizes. Click every filter and Surprise me.
Check console errors, error states, and page reload. Record actual outcomes.
When Datadog is connected, collect distinct healthy, failing and recovered trace IDs.
Use the same environment and traffic mix. Do not treat healthz as proof of /get health.
