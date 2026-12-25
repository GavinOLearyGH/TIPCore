# Formal adoption handoff — TIPClubhouse V0.4 Four-Pillar Ecosystem

Prepared by TIPCore, 24 December 2026 ET. **Handoff only; adoption requires separate approval.** TIPCore 0.4.0, Master Product Registry/schema 2.0.0, Activity Status 1.2.0, Course Data Contract 1.0.0, Design System 1.1.0. Pin the exact TIPCore commit containing this document on main (not the moving branch or runtime remote URL); verify local generated bundle manifest and checksums.

## 1. Audited consumer

TIPClubhouse V0.3 source `f57a8aeed56f58431925e69cf9a0c98158be193b`: `config/clubhouse-registry.mjs` imports the generated module, projection, destination and validator from vendor/tipcore-0.3.0; `productsFor` dynamically filters the ordered menu IDs by pillar; neutral local `tipclubhouse` hub uses order 1, type hub, and is not a menu member. `ENVIRONMENT="test"` and exact Pages host projection are deliberate. Descriptions are keyed by product ID. Existing community shortcuts are suppressed; preserve that flag and neutral hub, including its current return/navigation behavior. Do not make TIPClubhouse a fifth pillar or ninth/tenth product row.

## 2. Implement only after approval

- Independently generate and vendor consistent registry JSON, generated ESM, schema, validator and existing routing helper from TIPCore 0.4.0. Do not pair v2 data with a v1 validator; old consumers stay pinned to their current locally tested releases until individually migrated. Keep all current local shared CSS, focus, crest, Activity Status 1.2.0 and renderer behavior; exact bytes of those slices are unchanged.
- Render four data-driven groups in approved order: TIPGolf / Play the Course (TIPLinks, TIPDaily Springhaven), TIPGames / Play the Game (TIPWars, TIPDots, TIPPuzzle), TIPStudio / Build the Bag (TIPStudio), TIPTraining / Build the Player (TIPCoach, TIP7, TIP9). Pillar labels have no spaces. Preserve product-row normal-home behavior, existing layout, green separate Resume pill and community shortcut visibility.
- Audit hardcoded group-count/three-pillar labels, icon maps, product names/descriptions, accessibility labels, headings and metadata; add a simple course-appropriate `golf` and `tiplinks` icon through the existing icon system only if necessary. TIPLinks description: Virtual Links Course (or compatible short copy). Use official name TIPDaily Springhaven for public text and accessible row/Resume label; all ID-keyed logic remains `tipdaily`. Don't modify course labels within its own game at this stage. No new pillar theme.
- TIPLinks row opens the registered estate practice preview; no Resume, not an official round/leaderboard or production release. Never map TIPLinks to the Springhaven routes, save keys or activity producer. TIPDaily always opens existing Pages preview in Clubhouse; preserve existing Resume target generation for TIPDaily, TIPWars, TIPDots and TIPPuzzle. Resume appears only for valid existing activities; originating product still revalidates. Do not implement TIPLinks persistence/Resume, TIP Training Resume, TIPDuel or My TIP as part of adoption.
- Run catalog/route/Activity regression tests including old saved metadata with no writes, date/expiry behavior, independent simultaneous activities, wrong-course denial, every product link, return to Clubhouse, disclosure/keyboard/close/focus restoration, 320/375/390px, desktop, Safari and Chrome on physical devices. Test longer Springhaven title, no clipping/overflow, four groups scroll naturally; no new gameplay accesses. Explicitly verify no live Daily links from the preview/menu and no TIPmas access changes.
- Pin vendor source SHA and manifest, record product version, run tests and push only TIPClubhouse preview after separate approval; user verifies all rows and Resume before rolling out anything else.

## 3. Subsequent approval-gated roadmap

| Stage | Scope | Gate |
|---|---|---|
| 0 | TIPCore 0.4.0 | Core registry/compatibility, no consumer deploy |
| 1 | TIPClubhouse V0.4 preview | Separate approval, review nine launchers and all four existing Resume integrations |
| 2 | TIPLinks / TIPDaily Platform preview | Separate approval for player-facing TIPGolf/TIPLinks header, registry adoption and Clubhouse return; infrastructure remains independent. Evaluate stable course home and preview readiness; no automatic Springhaven engine update or TIPLinks Resume |
| 3 | TIPWars, TIPDots, TIPPuzzle, TIPStudio, TIPCoach, TIP7, TIP9 | Each independently approved local 0.4.0 registry vendor migration, navigation-only/public copy, own tests and pins; gameplay/content/save state protected |
| 4 | TIPDaily Springhaven preview | Separate approval, rename public text only, exact existing repo/URL/IDs/data/attempts; existing live and TIPmas remain frozen |
| 5 | Website preview and strategic/governing design references | Separate approvals; align four-pillar language, product destinations and public assets; no production release or strategy/brand document changes in this core phase |
| 6 | Production | Explicit release/route approvals after TIPmas and reconciliation; no automatic release |
| Future | Course-aware Activity Awareness | Independently validate TIPLinks persistence/restoration against Course Data Contract first; separate architecture and consumer adoption approvals |

A rollback is the prior locally vendored registry/validator pair and consumer release, not a save migration. Do not deploy cross-product updates simultaneously or wire a remote registry/CDN.

See [architecture decision](Four-Pillar-Ecosystem-V0.4.0.md) and [verification](../qa/four-pillar-verification.md).
