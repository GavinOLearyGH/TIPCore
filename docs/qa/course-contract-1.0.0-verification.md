# Course Data Contract 1.0.0 — verification record

TIPCore 0.2.0, 19 December 2026. Scope: contract and synthetic data only.

| Check | Result |
|---|---|
| TIPCore 0.1.7 baseline `npm run check` | 35/35 passed |
| TIPCore 0.2.0 `npm run check` (Node 24.24.0) | 92/92 passed, 0 failed/skipped (35 original + 57 new) |
| Protected 0.1.7 file hashes | 36/36 match, including Registry, Activity Status, styling, menus, assets, CI and original tests |
| Fixtures | 2 three-hole families, 5 immutable package revisions, 3 conditions/context snapshots, 4 simulated policy variants |
| Schema/runtime correspondence | 10/10 exact generated schemas |
| Version, digest, reference and historical restore | Passed |
| Course/deployment/competition/official-attempt record scope | Passed |
| New York and Dublin local dates, 23/25-hour DST, skipped/ambiguous midnight | Passed |
| Mock policy and public package admission | Passed, synthetic only |
| Repeated distribution build | Identical bundle-manifest SHA-256 |
| Consumer products | No changes or rollout; Platform V0.1A source unchanged |

Optional browser-runtime smoke: `COURSE_BROWSER=chromium CHROMIUM_PATH=/path/to/chrome node tests/course-browser.mjs` (or `COURSE_BROWSER=webkit` with installed Playwright WebKit). This uses only localhost with a synthetic fixture allowlist, native ESM, Web Crypto, Intl, pinned context, mobile/desktop viewports and storage-write checks. Attempted Chromium in the implementation environment; the installed wrapper had no Chromium executable. Browser execution could not start; WebKit browser binary also unavailable. Do not describe this as a browser pass. Node checks are complete; actual Safari/Chrome/device/Platform integration, engine parity and real server/data/access verification remain future phase gates.

No gameplay/engine extraction, real course geometry, private assets, user information, live services or auth. No production deployment or GitHub Pages changes. Existing consumer component pins remain independent. The platform handoff is an implementation gate, not rollout authorization.
