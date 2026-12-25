# TIPCore 0.4.0 — Four-Pillar Ecosystem Architecture

Approved architectural direction, 24 December 2026 (Eastern Time); ratified by the 2027 Strategic Product Plan V1.6 and consolidated 25 December 2026. The four-pillar architecture now governs the ecosystem and the revised governing references in the project Library. Design System 1.1.0 remains the visual and accessibility baseline. The pinned 0.4.0 runtime release and Registry 2.0.0 are unchanged; this is a documentation and compliance checkpoint, not another product release.

**The Irish Par — Golf. Beyond the Course.**

| Public pillar (ordered) | Promise | Permanent technical pillar ID | Ordered launchers |
|---|---|---|---|
| TIPGolf | Play the Course | `golf` | TIPLinks, TIPDaily Springhaven |
| TIPGames | Play the Game | `games` | TIPWars, TIPDots, TIPPuzzle |
| TIPStudio | Build the Bag | `studio` | TIPStudio |
| TIPTraining | Build the Player | `tipos` | TIPCoach, TIP7, TIP9 |

Pillar labels do not contain spaces. TIPStudio is both a pillar and its current single product; TIPTraining is a pillar, not a new app. TIPLinks is the flagship original course. TIPDaily Springhaven is the public identity of the founding course, not a new product ID. It retains **`tipdaily`**, all existing URLs, repository, type `game` (legacy compatibility), status, descriptor, themes, source evidence, save/leaderboard/attempt keys and activity metadata. New course launchers use `type: course` under `golf`; this is a catalog classification, not a change to the gameplay contract.

## Ownership and independence

- **TIPCore**: registry, shared locally vendored UI, versioned contracts, validation and test fixtures. No game engine, course data service, account system or database.
- **TIPDaily Platform**: separate infrastructure, engine, course loader, conditions, persistence, competition execution, rules and scoring. Not a brand pillar or launcher. TIPLinks is a customer-facing course using this platform. Springhaven remains independently deployed and maintained, with no engine upgrades, imports, migrations or redirects imposed by TIPCore.
- **TIPClubhouse**: central product discovery and future authorized resumption, across all four pillars; no ownership of product saves.
- **My TIP**: future identity and personal experience. No authentication, registration or cross-device synchronization implemented.
- **TIPDuel**: future competitive/multiplayer infrastructure; not a playable destination.
- **TGN**: community/news; Special Events and charity competitions: portfolio capabilities. Both existing records retain routes, names, statuses and themes, now neutral `pillar: null`; neither appears in the universal menu. Website likewise remains a neutral record, not a tenth launcher.

The public catalog is the single source of truth. Keep permanent product ID, internal pillar ID, course ID, route slug, display name, package, engine build and competition identity distinct. New original/partner courses get separate stable registered launcher IDs only upon approval and a real verified destination, with metadata matched to the platform's actual course package; not aliases of `tipdaily`. Additional games are entries under `games`, not new pillars. Never infer a URL from a display name or invent placeholder production destinations. Preserve the Course Data Contract 1.0.0 realm/course-scoped package, round, hole, competition, conditions, results, replay and access boundaries; independent same-day contests can share mode/local hole numbers without sharing data.

Play 1/3/9/18, daily conditions, leaderboards, events and charity contests are optional platform capabilities, enabled per course/competition, not mandatory course labels or commitments. Public guest play remains possible. Course package, assets, competing/access populations and commercial arrangements may differ across partners. Never deploy private assets/data to public Pages. Access mock fixtures are not security; authorization, identity and future sharing require a distinct approval and trusted enforcement.

## Registry 2.0.0 and preview decision

Canonical files: `registry/products.json`, `registry/products.schema.json` (schema 2.0.0), semantic validator `registry/registry.mjs`; generated ESM comes from `npm run generate`. `menuProductIds` is the authoritative nine-launcher ordered allowlist. Product rows are ordered within pillar; retained numeric order values need not be contiguous. New validator intentionally reads legacy schema 1.1.0 as well as 2.0.0. Old independent pins continue to work; old validator cannot read schema 2.0.0. Atomically vendor JSON, generated ESM, schema and validator from the same release; preserve local hub overlays and environment policy. Canonical schema describes official JSON; runtime validator also accepts validated neutral local hub overlays. Do not write back a projected catalog.

TIPLinks is **Playable Preview**, Heritage, descriptor **Virtual Links Course**, no production URL. Default launcher is [the verified 18-hole independent practice view](https://gavinolearygh.github.io/TIPDailyPlatform/tiplinks-estate-vegetation/). This is the estate Phase D view with configurable conditions and an enabled Play hole action, not the platform/developer homepage. [Daily-weather preview](https://gavinolearygh.github.io/TIPDailyPlatform/tiplinks-daily-weather/) is a separate candidate: observed on the audit with missing locked forecast and disabled Play until practice conditions are selected. Use the reliable practice launcher for now; a future stable canonical course home requires platform owner approval and route verification. The source reference is [the Phase D generator](https://github.com/GavinOLearyGH/TIPDailyPlatform/blob/edc6e6dbbc61b5317bb1662893470f9f909306c5/scripts/estate-vegetation-preview-v10.mjs), not proof that this commit is the deployed build (its workflow was cancelled). Live preview verified separately. The latest platform baseline inspected was `58bea7d742f98d024306d9fe1571a41b5a01a1dc`; its release declares practice only, no persistence, official play or activity publishing. Retain those constraints.

The preceding TIPLinks route/engine description records the original registry release evidence, not a claim about every later platform feature. The fresh 25 December review observed the same registered route serving the course player entry experience and the aligned menu. Registry productVersion/sourceCommit/note fields are historical provenance; the [consumer ledger](Consumer-Compliance-Register.md) records current observed source heads and preview evidence separately. No course persistence/official competition or Resume certification is inferred from a navigation review.

On the exact Pages host, unchanged `registryForHost` projects only `tipdaily` to its existing Pages mobile-preview route with Playable Preview status. Canonical public Springhaven route remains the live URL. All other public/test destinations preserve their old routing policy; TIPLinks falls back to its preview in both modes because no production URL exists. No timed cutover or production release. See [verification](../qa/four-pillar-verification.md).

## Visual standards

Use Heritage for TIPGolf and its course launchers: existing cream/paper/green brand tokens, crest identity, heading/body typography and approved touch/focus tokens. No fourth palette or new crest. Course landscapes, flags, local photography, course marks and existing club-specific Springhaven branding may distinguish courses inside their own experiences; discovery and normal entry navigation inherit common Heritage standards. Leave Competition (TIPWars) and Development (TIPCoach, TIP7, TIP9) themes and all remaining product themes exactly as recorded.

Continue Design System 1.1.0, normal-entry four-square menu, current marker, 48px controls, in-flow mobile navigation, visible keyboard focus and Escape/close restoration, programmatically focused noninteractive headings and local unsaved-session guards. Render the four groups from registry data rather than hardcoded labels, columns or row counts. Allow the longer TIPDaily Springhaven identity to wrap naturally rather than shrink the type, alter the crest or clip it; verify 320px through desktop and actual Safari/Chrome when adopting. No CSS, crest or menu renderer changes in 0.4.0.

## Activity Awareness — unchanged 1.2.0

Existing consumers read TIPDots, TIPWars, TIPDaily and TIPPuzzle under those exact product IDs and existing source-key/expiry/validation rules. A new public display name/group has no effect on `tipcore.activity.v1.tipdaily` or legacy `irish-par-{mode}:YYYY-MM-DD` keys. The current contracts, reader/writer, allowlist, tests of legacy expiry/attempt semantics and direct-resume routes are preserved. TIPLinks is **not** a supported activity producer/consumer. No resume pill, storage scanning, API, data migration or product connection added. Never reuse Springhaven's key or attempt identity.

Future gate (separate review and approval):

1. Platform independently validates save/restore of genuine unfinished rounds, completion/abandon/expiry, archived course/package/geometry, immutable conditions, engine build, competition identity and course-local calendar/DST. Demo/practice state must not imply an eligible competitive attempt.
2. Use Course Data Contract 1.0.0 `course-resume-reference`, `assertResumeReference`, `restoreContext` and matching trusted realm/course scope (see [course contract](../../course/1.0.0/README.md)); no silent upgrades or fallback to a newer package or wrong course.
3. Design a separate versioned, allowlisted course-aware Activity adapter; bind distinct product and course IDs, opaque round/activity reference, matching context digest, appropriate expiry and source fingerprint. Authorized same-origin metadata only; no arbitrary resume URL or private course payload. Originating course owns full save validation. Fail safely on unavailable storage, missing package, expired contest, revoked access or stale target; never create an attempt on failed resume.
4. Verify multiple simultaneous activities, two courses with identical dates/modes, cross-course denial, exact resume into correct round, older Springhaven and all four existing producers, storage failures, frontend navigation and accessibility. Course integration/Clubhouse consumption requires separate approval. No implementation now.

One ecosystem. Four pillars. Independent products. Shared standards.

## Strategy V1.6 governance consolidation

The governing Brand & Product Design System, Visual Brand Guide, Technical Design Reference and Design Compliance Checklist (1.1.0, Strategy V1.6 amendment, 25 December 2026) are updated in the project Library. The latest [consumer register](Consumer-Compliance-Register.md) records a fresh read-only menu review of all nine launchers plus the Clubhouse. Website adoption remains a separately scoped preview-only workstream; use the [pinned TIPWebsite handoff](TIPWebsite-four-pillar-handoff.md). Physical devices, assistive technology and independent functional release acceptance remain separate. No new product versions, runtime changes or deployments are required for this consolidation.
