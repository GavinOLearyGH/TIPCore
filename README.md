# TIPCore — The Irish Par

Internal shared technical foundation, **0.8.0** (Golf Symbol Library **1.0.0**, Daily Touch **1.2.0**, compatible with 1.0.0 and 1.1.0, Master Product Registry **2.1.0** / schema **2.0.0**, Activity Status **1.2.0**, Course Data Contract **1.0.0**, Design System **1.1.0**). Four customer-facing pillars: TIPGolf · TIPGames · TIPStudio · TIPTraining. Nine customer-facing launchers. Existing apps retain their independently tested pins; the previous 2.0.0 navigation rollout was verified; 2.1.0 consumer adoption is pending. Further releases require separate approval.

One ecosystem. Four pillars. Independent products. Shared standards.

## Contents
- registry/products.json — definitive editable registry; schema + semantic validator.
- design/ — locally vendored approved V1.1 tokens and reference components.
- components/ — shared normal header and optional discovery menu.
- assets/identity/ — pinned master crest and browser/install exports.
- activity/ — Activity Status 1.2.0; independent compatibility slice.
- [course/1.0.0/](course/1.0.0/README.md) — neutral, versioned course package/context schemas, utilities and synthetic fixtures; no gameplay, authentication, storage or consumer rollout.
- templates/ — metadata and release record.
- demo/ — internal local-only navigation example.
- scripts/ and tests/ — dependency-free Node 20+ checks and build.

## Local preview and release
Run `npm run check` (no npm install required). This generates a local registry module and a deterministic checksummed dist/ bundle. Serve the repository or dist/ using a local HTTP server, then open demo/index.html. Do not publish the demo or deploy any product. After CI succeeds, download the build artifact and vendor only agreed files from that pinned commit. No runtime CDN, cross-product fetch or production deployment. GitHub Pages is deliberately not configured.

## Adoption and release boundaries
Each product owns its home route, theme aliases, save semantics, settings, active gameplay/session and release process. Copy the registry, design and component files from the same pinned version (keep relative paths). Mount the header only on agreed normal entry screens. Explicitly select environment public (default) or test. Product-specific hooks must protect real unsaved work. No shared gameplay storage or database; optional same-origin activity metadata only. No simultaneous release. The approved TIPDots pilot and subsequent Phase 4 preview deployments passed automated regressions; physical-device sign-off is still required for broader release. TIPDaily production is frozen through TIPmas and separate live reconciliation/approval. On the exact GitHub Pages host, the 0.1.2 shared routing policy projects only TIPDaily to its registered preview; all other hosts retain canonical public routing. No automatic date-based cutover.

## Source and limits
V1.1 pinned TIPCoach reference: https://github.com/GavinOLearyGH/TIPOS_V3.0/tree/587f2550afe3dc3eea30d06462a52290d7c76aee. Original CSS and asset provenance are retained.

Registry source/deployment evidence comes from the 18 Dec audit and Phase 3/4 preview deployments; production service reachability/availability is not newly certified. Browser/device/assistive technology validation pending. TIPCoach descriptor stays at governing Tell · Ask · Explore; its existing Ask-first UX is not modified. TIPDots appearance remains product-specific. Governance reference alignment is recorded below; gameplay, live production services and player data remain unchanged.

### Phase 5B

TIPCore 0.1.3 / Registry 1.1.0. `menuProductIds` is the authoritative ordered seven-product switcher; brand home and embedded capability records stay registered but are excluded. Pages routing uses the exact GitHub Pages host. Vendor independently; no remote runtime dependency. Production deployment remains on hold.

### Universal Focus Management (0.1.4)

Vendor `design/focus.css` locally, load it after product CSS, and add `data-tip-focus="0.1.4"` to the document root. The focus slice is independently pinnable; existing menu/registry pins and each product release remain independent. Use the product's approved `--tip-focus` theme token, with a scoped `--tip-focus-color` only for contrasting surfaces. Retain programmatic heading focus and native or app-managed dialog/menu restoration. See [the focus standard](docs/architecture/universal-focus.md). TIPDaily preview entry screens only; TIPmas and production remain frozen.

### TIP Training (0.1.5)

Public pillars: TIP Games — Play the Game; TIP Studio — Build the Bag; TIP Training — Build the Player. The named offering is TIPTraining, the internal pillar ID stays `tipos`. Pin the 1.2.0 registry locally; existing URLs, IDs, menu membership, routing, renderer and focus pins are unchanged. Seven products remain the only product launchers; TIPClubhouse is a shared return route on Pages, TIPDuel has no launch destination. Strategy V1.2 governs this label-only product rollout.

### Activity Status v1.1.0 (0.1.7)

TIPClubhouse reads lightweight, expiring product-owned summaries for TIPDots, TIPWars and TIPDaily Pages. Direct resume always revalidates in the originating game; an expired or invalid link must never create an attempt. Legacy TIPDots records remain readable. Optional same-origin activity summaries: [contract and integration](activity/README.md). Existing registry and design pins are unchanged.

### Course Data Contract (0.2.0)

Strategy V1.5. Additive, independent contract 1.0.0; all old assets, UI, registry, routing and Activity Status files retain their original bytes. See [contract reference](course/1.0.0/README.md), [ADR-002](docs/architecture/ADR-002-course-data-contract.md) and [formal V0.1B handoff](docs/architecture/TIPDaily-Platform-V0.1B-handoff.md). The bundle is a development artifact, not a public Pages site. Synthetic mock access policies are not security. No consumer release is authorized by this commit.

### TIPDaily Platform roadmap (revision 2)

See the [approved development roadmap](docs/architecture/TIPDaily-Platform-roadmap.md) and [updated V0.1B handoff](docs/architecture/TIPDaily-Platform-V0.1B-handoff.md). Springhaven is a read-only one-time reference, permanently independent of the new platform's engine and release cycle. The contract implementation remains pinned to commit `72b611e9dcf4b3d46fa4c9e799623980d3314aed`; this documentation update does not change 0.2.0 or any consumer component.

### TIPPuzzle registry and Activity Awareness (0.3.0)

Registry 1.3.0 adds TIPPuzzle as the fourth TIP Games and eighth product launcher (Heritage; Golf Logic Puzzles; Playable Preview; no production URL). Activity Status 1.2.0 reads the deployed 1.1.0 generic producer’s existing v1 metadata and validates the daily ID/source binding, current Eastern Time date/weekend schedule, exact next-midnight expiry, and source fingerprint. No migration, board parsing or writes. All old product records, component and Course Contract 1.0.0 pins remain unchanged. See [TIPClubhouse handoff](docs/architecture/TIPPuzzle-TIPClubhouse-handoff.md) and [verification](docs/qa/tippuzzle-registry-activity-verification.md). Adopt independently only after approval; no product deployments in this release.

### Four-pillar ecosystem (0.4.0)

[Architecture decision](docs/architecture/Four-Pillar-Ecosystem-V0.4.0.md) · [TIPClubhouse adoption handoff and roadmap](docs/architecture/TIPClubhouse-four-pillar-handoff.md) · [Verification](docs/qa/four-pillar-verification.md). Registry 2.0.0 adds TIPLinks (Heritage, Playable Preview) and reclassifies existing `tipdaily` as TIPDaily Springhaven under TIPGolf; technical identities, routes, saved data, Activity 1.2.0 and Course Contract 1.0.0 remain unchanged. V2 validator also reads v1.1 schema; vendor the schema, validator and generated catalog together. No TIPLinks Resume or production URL. The approved architecture was subsequently ratified by Strategy V1.6; governing references are aligned without changing the runtime release.

## Consumer adoption

See the [Consumer Compliance Register](docs/architecture/Consumer-Compliance-Register.md) for navigation version adoption, release verification and preview protection.

### Strategy V1.6 alignment (25 December 2026)

[Current architecture](docs/architecture/Four-Pillar-Ecosystem-V0.4.0.md) · [Fresh compliance evidence](docs/architecture/Consumer-Compliance-Register.md) · [TIPWebsite preview handoff](docs/architecture/TIPWebsite-four-pillar-handoff.md). Library design references retain V1.1.0 with the four-pillar naming amendment. The runtime source pin remains `9585a2d2288be939eb9cf908695692afd55deae7`. No new runtime or product version.

### Daily Touch (0.5.0, 26 December 2026)

[Daily Touch Contract 1.0.0](daily-touch/1.0.0/README.md) · [Technical audit and architecture](docs/architecture/daily-touch/Daily-Touch-architecture.md) · [TIPClubhouse V0.5A handoff](docs/architecture/daily-touch/TIPClubhouse-V0.5A-handoff.md). Opt-in local participation events, strict ET clock/streak calculation, transactional IndexedDB adapter and three synthetic reference producer adapters. No consumer is integrated or deployed. Independent adoption prompts: [TIPPuzzle](docs/architecture/daily-touch/TIPPuzzle-adoption.md), [TIPDots](docs/architecture/daily-touch/TIPDots-adoption.md), [TIP7](docs/architecture/daily-touch/TIP7-adoption.md). Navigation pin remains 0.4.0 / Registry 2.0.0; Activity Status 1.2.0, Course Data Contract 1.0.0 and Design System 1.1.0 are unchanged. Device storage partition/physical iOS install continuity is a separate gate. No authentication, shared backend, player data, live or Pages deployment.


### Daily Touch ecosystem expansion (0.6.0, 26 December 2026)

[Daily Touch Contract 1.1.0](daily-touch/1.1.0/README.md) · [Qualification matrix](docs/architecture/daily-touch/Daily-Touch-V1.1-qualification-matrix.md) · [Gated adoption sequence](docs/architecture/daily-touch/Daily-Touch-V1.1-adoption-roadmap.md). Eight eligible products across three participating pillars; TIPStudio remains an independent launcher but not a producer. Original 1.0.0 pilot wire records, identity namespace, ET rules and IndexedDB storage remain unchanged. Adopt expanded reader in TIPClubhouse first; no consumer deployment approved. Separate prompts: [TIPLinks](docs/architecture/daily-touch/TIPLinks-V1.1-adoption.md), [TIPDaily Springhaven](docs/architecture/daily-touch/TIPDaily-Springhaven-V1.1-adoption.md), [TIPWars](docs/architecture/daily-touch/TIPWars-V1.1-adoption.md), [TIPCoach](docs/architecture/daily-touch/TIPCoach-V1.1-adoption.md), [TIP9](docs/architecture/daily-touch/TIP9-V1.1-adoption.md), [TIPClubhouse compatibility](docs/architecture/daily-touch/TIPClubhouse-V0.5.1-compatibility-handoff.md).


### Shared Golf Symbol Library (0.7.0, 26 December 2026)

[Golf Symbol Library 1.0.0](golf-symbols/1.0.0/README.md) · [Reference demo](demo/golf-symbols.html) · [TIPGames product identity transition proposal](docs/architecture/golf-symbols/TIPGames-product-transition.md). Nine exact TIPDots presentation identifiers plus proposed Tee. Independent dependency-free versioned catalog, schema, accessible opt-in renderer with local vector/glyph/text modes and theme aliases. No gameplay semantics or adoption. Registry 2.0.0, Activity Status 1.2.0, Daily Touch 1.1.0, Course Data 1.0.0, Design System 1.1.0, navigation, compliance and all previous runtime slices unchanged. Proposed [TIPTour](docs/architecture/golf-symbols/TIPTour-handoff.md) and [TIPWars Range Arena](docs/architecture/golf-symbols/TIPWars-Range-Arena-handoff.md) handoffs require separate approval; reserve existing tipwars identity, saves, links and history. No new launchers or deployment.

### TIPWars identity transition (0.8.0)

[Architecture and rollout](docs/architecture/tipwars-transition/transition.md) · [Daily Touch 1.2.0](daily-touch/1.2.0/README.md) · [Clubhouse handoff](docs/architecture/tipwars-transition/TIPClubhouse-adoption.md) · [TIPWars handoff](docs/architecture/tipwars-transition/TIPWars-adoption.md). Retired campaign identity stays valid for historical events; Arena has a distinct launcher and match completion. No consumer deployment. Build outputs old Daily Touch readers exclusively with their pinned 2.0.0 registry under dist/compatibility/registry-2.0.0.
