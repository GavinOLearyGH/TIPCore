# TIPWebsite — Strategy V1.6 four-pillar preview handoff

**Scope:** Website preview only, subject to separate TIPWebsite implementation approval. This handoff is not a release to production.

## Immutable references

- 2027 Strategic Product Plan **V1.6**; Brand & Product Design System **1.1.0** (25 Dec 2026 four-pillar governance amendment), Visual Brand Guide, Technical Design Reference and Compliance Checklist in the project Library.
- [TIPCore 0.4.0 release](https://github.com/GavinOLearyGH/TIPCore/tree/9585a2d2288be939eb9cf908695692afd55deae7); [Master Product Registry 2.0.0](https://github.com/GavinOLearyGH/TIPCore/blob/9585a2d2288be939eb9cf908695692afd55deae7/registry/products.json). Activity Status 1.2.0 and Course Data Contract 1.0.0 remain independent. Do not vendor unrelated runtime slices.
- [Website current source baseline](https://github.com/GavinOLearyGH/TIP_Website_v3.2.3/tree/b7dac42a6ccbf75c25403e1cf79abcd27148e52b/v4-preview), [Pages preview](https://gavinolearygh.github.io/TIP_Website_v3.2.3/v4-preview/). Recheck latest head and worktree before changes; avoid overwriting concurrent work.
- [Current TIPCore architecture](Four-Pillar-Ecosystem-V0.4.0.md), [compliance register](Consumer-Compliance-Register.md).

## Required discovery architecture

**The Irish Par — Golf. Beyond the Course.**

1. TIPGolf — Play the Course: authentic virtual golf and future partner courses.
2. TIPGames — Play the Game: golf-inspired strategy, competition, logic.
3. TIPStudio — Build the Bag: equipment education, craftsmanship and personal equipment development.
4. TIPTraining — Build the Player: coaching, movement and skills.

Nine launchers in exact registry order. Use these names, descriptors, themes, status labels and destinations; no improvised URLs. Website marketing layout is distinct from normal app header geometry. TIPClubhouse is our central gateway, separate from the nine launchers: [Your Digital Golf Home](https://gavinolearygh.github.io/TIPClubhouse/). It is not a fifth pillar.

| Pillar | Product | Descriptor | Theme | Pages status | Pages destination |
|---|---|---|---|---|---|
| TIPGolf | TIPLinks | Virtual Links Course | Heritage | Playable Preview | [Open preview](https://gavinolearygh.github.io/TIPDailyPlatform/tiplinks-estate-vegetation/) |
| TIPGolf | TIPDaily Springhaven | Daily Challenge | Heritage | Playable Preview | [Open preview](https://gavinolearygh.github.io/TIPOS_V3.0/daily-challenge/) |
| TIPGames | TIPWars | Golf Strategy Simulation | Competition | Playable Preview | [Open preview](https://gavinolearygh.github.io/TIPWars/) |
| TIPGames | TIPDots | The Card Table | Heritage | Playable Preview | [Open preview](https://gavinolearygh.github.io/TIPDots/) |
| TIPGames | TIPPuzzle | Golf Logic Puzzles | Heritage | Playable Preview | [Open preview](https://gavinolearygh.github.io/TIPPuzzle/) |
| TIPStudio | TIPStudio | Build the Bag | Heritage | Product Preview | [Open preview](https://gavinolearygh.github.io/TIPStudio/) |
| TIPTraining | TIPCoach | Tell · Ask · Explore | Development | Product Preview | [Open preview](https://gavinolearygh.github.io/TIPOS_V3.0/) |
| TIPTraining | TIP7 | Stretch & Strength | Development | Product Preview | [Open preview](https://gavinolearygh.github.io/TIP7_v0.1/) |
| TIPTraining | TIP9 | Swing & Skill | Development | Product Preview | [Open preview](https://gavinolearygh.github.io/TIP9_v0.1/) |

Canonical TIPDaily Springhaven is **Live** at https://www.theirishpar.com/DailyChallenge/; Pages discovery links to its separately labelled **Playable Preview** using the exact registered route. Existing deliberate live Springhaven access must remain available as clearly differentiated live access, not an ambiguous preview button. No redirects, engine changes or production updates. TIPLinks and the other seven products have no approved production URL; do not invent one. Preserve all existing public routes and anchors, including `/games/#events`, `/studio/`, `/tipos/`, `/DailyChallenge/` and TGN. `tipos` and `tipdaily` remain technical identities; the old route can display TIPTraining without redirecting or renaming it.

## Website implementation brief

- Audit current preview source and legacy vendor first; update homepage, four-pillar menus/cards and relevant preview landing pages, labels, headings, descriptions, alt text, title/description and social metadata. Use unspaced public pillar names. TIPGolf inherits Heritage.
- Add a TIPGolf preview landing section or route only if needed (e.g. `v4-preview/golf/`, explicitly a new preview route); include TIPLinks first and TIPDaily Springhaven second, then accurately described prospective partner-course proposition. No fictional partners, customer commitments, private content, invented screenshots or player-level information. Play formats, daily conditions, leaderboards and events are optional platform capabilities, not promises of every course. Use verified course imagery or clearly labelled illustrative assets.
- TIPGames lists TIPWars, TIPDots, TIPPuzzle in order. TIPStudio opens the standalone mobile product preview. TIPTraining presents TIPCoach, TIP7, TIP9; not a standalone application. Keep the existing marketing header proportions, crest, approved fonts/tokens, responsive behaviour, engagement/enquiry functions and existing project imagery.
- TIPClubhouse gets a clear central CTA. My TIP and TIPDuel are future supporting services; TGN/community and Special Events are existing supporting capabilities, not additional menu launchers. TIPDaily Platform and independent engine are internal infrastructure; do not expose developer/catalog routes or represent platform as an extra consumer product.
- Vendor the registry/navigation files from the pinned TIPCore release locally and preserve the exact host-based preview projection. Use registry data for discovery order, status and URL; retain local website integration and approved exceptions. Do not fetch live registry at runtime. Existing non-navigation code and product behaviour remain untouched. Do not add website-owned Activity Status reads/writes or new Resume controls.
- Preserve existing preview protections (e.g. indexing controls wherever present); no cPanel package, DNS, production routing/redirect, live website, Springhaven or TIPmas edits. No changes to any other repo. Do not publish any private course asset or player information.

## Acceptance and delivery

1. Reconcile actual current source and previously published preview; scope changes to website preview only. Confirm no production package paths are touched.
2. Verify the exact four pillars/promises, nine names and order, descriptors, status labels, preview hrefs and separate Clubhouse return/CTA; ensure canonical live Springhaven link is distinct if retained. Verify existing route/anchor compatibility and all destinations, not just card rendering.
3. Test desktop and mobile at 320/390/430 CSS px, 200% text/reflow, keyboard/focus indicators and restoration, menu close/Escape, safe area, tap targets, no overflow, readable contrast, metadata, no broken images/links. Run applicable existing website regression tests and Chromium/WebKit browser tests. Preserve current header and theme; document any justified local exception.
4. Push only the website preview changes to GitHub Pages after successful tests. Verify actual Pages output independently, report commit SHA, exact preview URL, workflow/run link, test results, before/after and exceptions. Record physical iPhone Safari and Android Chrome and assistive-tech status explicitly (NOT TESTED if unavailable). No live approval implied.
5. Return the evidence to TIPCore for updating the website checkpoint in the compliance register. No version increase solely to change public copy unless the independent website release process requires it.

One ecosystem. Four pillars. Independent products. Shared standards.
