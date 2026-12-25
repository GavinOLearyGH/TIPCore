# TIPCore Consumer Compliance Register — 25 December 2026

The [machine-readable register](../../compliance/consumers.json) is a release checkpoint, not a replacement for the Master Product Registry. TIPCore **0.4.0** source `9585a2d2288be939eb9cf908695692afd55deae7`, Master Product Registry **2.0.0**, Design System **1.1.0**. Navigation is the only adopted slice; Activity Status and gameplay pins are independent.

| Consumer | Navigation pin | Registry | Source reference | Preview result |
|---|---|---|---|---|
| TIPClubhouse | 0.4.0 | 2.0.0 | [37b98ce](https://github.com/GavinOLearyGH/TIPClubhouse/commit/37b98cebb07ba825d4d799a3d37388fb6d194897) | verified |
| TIPLinks | 0.4.0 | 2.0.0 | [e82a982](https://github.com/GavinOLearyGH/TIPDailyPlatform/commit/e82a9822bd7c88ac1ae12b0fb4a8f89887fda6c0) | verified |
| TIPDaily Springhaven | 0.4.0 | 2.0.0 | [85283f0](https://github.com/GavinOLearyGH/TIPOS_V3.0/commit/85283f072732fa7a09ae9c3b09cc3ff0de358363) | verified |
| TIPWars | 0.4.0 | 2.0.0 | [741b34d](https://github.com/GavinOLearyGH/TIPWars/commit/741b34d4192529c6dea3676ab882f8db36dfc2be) | verified |
| TIPDots | 0.4.0 | 2.0.0 | [50972f8](https://github.com/GavinOLearyGH/TIPDots/commit/50972f83fb7ddb99427d6a269961613501a299f4) | verified |
| TIPPuzzle | 0.4.0 | 2.0.0 | [033e6da](https://github.com/GavinOLearyGH/TIPPuzzle/commit/033e6da8e6d44fd0c2f50b802cc0c9d884fd01fb) | verified |
| TIPStudio | 0.4.0 | 2.0.0 | [7714bc1](https://github.com/GavinOLearyGH/TIPStudio/commit/7714bc1943fcf095696730d2ecca6e347389bb91) | verified |
| TIPCoach | 0.4.0 | 2.0.0 | [85283f0](https://github.com/GavinOLearyGH/TIPOS_V3.0/commit/85283f072732fa7a09ae9c3b09cc3ff0de358363) | verified |
| TIP7 | 0.4.0 | 2.0.0 | [c62d913](https://github.com/GavinOLearyGH/TIP7_v0.1/commit/c62d913aad7c4fc12c83746da8b07f920331139f) | verified |
| TIP9 | 0.4.0 | 2.0.0 | [171d33d](https://github.com/GavinOLearyGH/TIP9_v0.1/commit/171d33d28e2c305efcaeb0bcdda076df121c194b) | verified |

## Rollout result

All eight outstanding preview menus were verified after deployment; TIPClubhouse and TIPLinks were already aligned and remain untouched. All seven affected repositories' latest navigation CI checks succeeded in Chromium and WebKit, as did their applicable existing product checks and Pages publishing workflows. The recorded source pin represents the navigation slice, not the independent product engine or Activity Status version. The register contains per-repository workflow run links and explicit preview observations.

TIPCoach required another reload after its service-worker update. Springhaven’s previously cached desktop test shell needed a fresh preview load to show the new menu. Its original desktop layout and non-Pages renderer are intentionally unchanged. Physical iPhone Safari was not tested; the mobile viewport and WebKit automation plus direct Pages observation are the verification evidence.

## Release checkpoint

1. Record the required navigation version and immutable source commit whenever TIPCore registers a product, revises a pillar, or changes routes. Check canonical [registry/products.json](../../registry/products.json), not a duplicate catalog.
2. Each independent consumer vendors the same six navigation files plus compatible Clubhouse return extension; verify `PIN.json` hashes and import the matching registry, validator and renderer. Preserve older Activity Status, course, focus, and gameplay pins.
3. Run `node --test tests/navigation-040.test.mjs` in each newly adopting repo. The companion Chromium/WebKit workflow verifies 320×568 and 390×844 touch plus 1280×900 desktop, exact order and hrefs, one current marker, independent Clubhouse home, 48px controls, no overflow and focus restoration. Existing functional/regression suites remain required.
4. Record commit, test results, GitHub Pages workflow and direct preview observation in the register; distinguish a source adoption from verified deployment. An outstanding preview or failed test stays pending, not aligned.
5. Product releases remain independent. Never fetch shared components at runtime or automatically deploy a consumer when TIPCore changes. Keep production and seasonal exceptions explicitly protected.

Springhaven's **Pages preview navigation only** is eligible; its independently deployed live game, original non-Pages menu, engine, gameplay, weather, saved progress, event code and TIPmas remain unchanged. The live website and its preview are not part of this rollout. TIPClubhouse and TIPLinks were already aligned and were not modified.

Registry data and release 0.4.0 runtime code remain unchanged; register and conformance test are governance additions. Update this ledger after verifying each preview.

## Strategy V1.6 consolidation — fresh review, 25 December 2026

All ten current application Pages launchers (nine products plus the Clubhouse) were reviewed again against the pinned Registry 2.0.0. All nine independent consumer repositories were read-only checked; their current observed source heads match the recorded references (TIPDaily and TIPCoach share a repository). Source head agreement and browser observations are separate evidence; a live page alone does not prove a particular deployed Git SHA.

| Check | Result |
|---|---|
| Four pillar labels / promises and nine products in exact order | 10/10 |
| Exact projected Pages destinations and appropriate availability labels | 10/10 |
| Correct current marker, including no product marked current in Clubhouse | 10/10 |
| Separate Clubhouse return (TIPLinks compact link is an existing exception) | 10/10 |
| Menu controls / rows at least 48 CSS px; close and restore focus | 10/10 |
| Existing prior Chromium and WebKit navigation and applicable product regression evidence | Retained; see linked workflow runs |
| Physical iPhone Safari / Android Chrome, installed PWA navigation/cache refresh, real VoiceOver/TalkBack | **NOT TESTED — release gate remains open** |
| Fresh gameplay, private saves, live services, full assistive technology audit | Not re-executed in this read-only governance review; earlier regression evidence retained |

TIPDaily Springhaven was observed in the Pages mobile test shell, not its live game. Its unchanged legacy product header/title and canonical live status are compatible with its preview navigation label **Playable Preview**. TIPCoach's contextual home descriptor **Ask · Explore** remains intentional; menu identity is **Tell · Ask · Explore**. TIPLinks keeps its compact Clubhouse return and registered URL; no Resume or official competition certification is implied. No product runtime was modified. No physical-device or production sign-off is claimed.

**Website outstanding:** [TIPWebsite preview](https://gavinolearygh.github.io/TIP_Website_v3.2.3/v4-preview/) still displays the older three-pillar structure in the current read-only review. Repository `GavinOLearyGH/TIP_Website_v3.2.3`, observed head `b7dac42a6ccbf75c25403e1cf79abcd27148e52b`. The preview has older vendored navigation/registry references. This is a separate discovery surface, not an eleventh app consumer or tenth product launcher. Status **pending**; see [formal website handoff](TIPWebsite-four-pillar-handoff.md). Live website not changed or re-certified.

**Physical testing gate:** On actual iPhone Safari and Android Chrome, test every launcher at normal entry: fresh load and returning cached/PWA session, exact grouping and destinations, touch target/reflow/safe-area, scrolling and dismissal, hardware keyboard/Escape where available, focus restoration, Back navigation, and VoiceOver/TalkBack landmarks/current labels. On sanctioned preview-only test profiles verify eligible Resume pills for existing four producers and their removal after completion/expiry, including ET boundary; do not create attempts or alter production data. Record device/OS/browser/build, screenshots, outcome, exception and approver per product. Existing activity contracts remain unchanged; no new Training or TIPLinks Resume is authorized.

Governing references in the project Library (all 1.1.0, Strategy V1.6 amendment dated 25 December 2026): Brand & Product Design System, Visual Brand Guide, Technical Design Reference, Compliance Checklist. Retain the current runtime pin, existing headers, crest/theme tokens and accessibility. The ledger records the application observations separately from the canonical registry release provenance. No product or version increment necessary. Website adoption is separately approved and verified before updating its checkpoint.
