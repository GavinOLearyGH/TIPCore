# TIPCore 0.4.0 verification — 24 December 2026 ET

## Source and deployment audit (read only)

- Starting TIPCore main: `ae7dce5bba0b1aac12b9ab16eb4e5755b048e647` (0.3.0, Registry 1.3.0, schema 1.1.0, Activity 1.2.0). Exact baseline tree reconstructed and independently tested: **107/107**.
- TIPClubhouse main `f57a8aeed56f58431925e69cf9a0c98158be193b`; actual neutral hub projection, dynamic grouping, preview policy and local vendor imports inspected.
- TIPDaily Platform main `58bea7d742f98d024306d9fe1571a41b5a01a1dc`; release and preview docs inspected. Phase D source commit `edc6e6dbbc61b5317bb1662893470f9f909306c5` is generator provenance only; its workflow 51236151364 and later platform workflow 51484967374 were cancelled. Do not claim either deployed successfully. Browser evidence independently confirms the registered route.
- All nine Pages product destinations opened read-only and displayed the expected product. No round, puzzle, session or attempt started or resumed; no gameplay/player state deliberately changed. Registered URL/ID/status/metadata equality independently asserted for every retained product/capability/website record, with only approved name/pillar/order changes. Production endpoints were preserved by exact comparison, not interacted with or re-certified.

| Product ID | Public name in registry | Registered preview / observed destination |
|---|---|---|
| tiplinks | TIPLinks | [18-hole estate practice](https://gavinolearygh.github.io/TIPDailyPlatform/tiplinks-estate-vegetation/) — opened; enabled Play hole; independent practice |
| tipdaily | TIPDaily Springhaven | [Daily Challenge](https://gavinolearygh.github.io/TIPOS_V3.0/daily-challenge/) — existing mobile-preview wrapper and Springhaven iframe rendered; old name expected until adoption |
| tipwars | TIPWars | [TIPWars](https://gavinolearygh.github.io/TIPWars/) — product home rendered |
| tipdots | TIPDots | [TIPDots](https://gavinolearygh.github.io/TIPDots/) — game chooser rendered |
| tippuzzle | TIPPuzzle | [TIPPuzzle](https://gavinolearygh.github.io/TIPPuzzle/) — daily puzzle chooser V0.1B.2 rendered |
| tipstudio | TIPStudio | [TIPStudio](https://gavinolearygh.github.io/TIPStudio/) — product home rendered |
| tipcoach | TIPCoach | [TIPCoach](https://gavinolearygh.github.io/TIPOS_V3.0/) — existing #/home route opened |
| tip7 | TIP7 | [TIP7](https://gavinolearygh.github.io/TIP7_v0.1/) — daily movement home rendered |
| tip9 | TIP9 | [TIP9](https://gavinolearygh.github.io/TIP9_v0.1/) — practice home rendered |

All existing URLs, statuses, themes and version/provenance fields are preserved, even where a deployed app has since advanced. This is a pillar alignment, not a full product version refresh. Course weather preview currently lacked locked forecast on the observed date; default TIPLinks practice route chosen instead. No new production URL.

## Automated checks

`npm run check`: **120/120 passed**, no skips/failures. Generates a local versioned checksummed bundle. Registry JSON Schema (Draft 2020-12) separately validated both canonical 2.0.0 and historical 1.3.0 fixtures using Python jsonschema. Core tests cover:
- Exact original product metadata, routes, IDs, public/test destination and host projection; four approved pillar names/promises/order and nine launchers; no additional infrastructure launcher.
- V1.1 schema / Registry 1.3.0 and old menu model remain readable under v2 validator; v1 validator rejects v2 correctly. Legacy 0.1.7 byte guard remains active with historical snapshots.
- Neutral TIPClubhouse overlay and ordered dynamic grouping, future course/game registry entries without invented routes, invalid schema/pillar/order/classification/route rejection; normal focus/close/current-marker and navigation guard DOM tests.
- 0.3.0 protected-slice SHA256 baseline verifies Activity, Course Contract, Design tokens, focus, crest, renderer and routing are byte-identical. Activity 1.2.0 remains four products only; old Dots, Wars, Springhaven, Puzzle producers, DST, expiry, competition/official attempt and invalid storage checks pass; TIPLinks never reads product activity. Course context/scope/access compatibility tests unchanged.
- Exact generated local registry, manifest versions and artifact digests.

Existing product pages were checked in cloud Chrome for reachability, not updated UI. The local Chromium launcher could not start because the browser binary is unavailable; physical mobile Safari/Chrome and visual layout validation for the new menu remain approval-gated consumer tests. DOM fixture checks test accessibility semantics and event wiring, not physical-device or screen-reader certification. CSS/header/focus unchanged. No production or consumer deployment is authorized.

Adoption handoff: [TIPClubhouse four-pillar handoff](../architecture/TIPClubhouse-four-pillar-handoff.md).
