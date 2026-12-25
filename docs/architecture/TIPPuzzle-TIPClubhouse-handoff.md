# TIPClubhouse — TIPPuzzle Launcher & Activity Awareness handoff

24 December 2026 | TIPCore 0.3.0 | Registry 1.3.0 (schema 1.1.0) | Activity Status 1.2.0 (wire schema 1) | Design System 1.1.0

**Separate consumer approval required.** This Core release completes the authoritative registry and consumer validation only. TIPPuzzle and TIPClubhouse are independent products; no consumer changes/deployments are part of this commit.

## Baselines and provenance

- TIPCore release: pin the immutable 0.3.0 source commit identified in its release report. Use `npm run check` to generate the deterministic `dist/` and verify file hashes against `dist/bundle-manifest.json`.
- [TIPPuzzle V0.1B.1 deployed producer](https://github.com/GavinOLearyGH/TIPPuzzle/tree/25c55f855cf424c4de2eafb06fb2063d44dec533); [successful preview workflow](https://github.com/GavinOLearyGH/TIPPuzzle/actions/runs/51699648205); [product handoff](https://github.com/GavinOLearyGH/TIPPuzzle/blob/25c55f855cf424c4de2eafb06fb2063d44dec533/docs/TIPCore-handoff.md).
- [TIPClubhouse inspected baseline](https://github.com/GavinOLearyGH/TIPClubhouse/tree/3df966f1b29808da7d6c6e0c5d32b41c6775c329).
- Strategic Product Plan V1.5 / Design System V1.1 define three pillars, independent releases, local vendoring and preview-only release boundaries. TIPPuzzle registration is the approved additive portfolio decision; no governing Library documents changed here.
- Previous pins (Registry 1.2.0, Activity 1.1.0 and earlier) remain valid; Course Data Contract 1.0.0 and existing styling/header/menu renderer, focus and routing slices remain unchanged.

## Launcher adoption

1. Create a separately versioned Clubhouse preview release. Vendor Registry 1.3.0 canonical JSON, generated module, schema, validator and routing from the pinned TIPCore release. Keep imports relative and coherent; no runtime fetch/CDN. Adopt Activity Status 1.2.0 separately. Keep local header identity overlay for `tipclubhouse` (not a menu member).
2. `menuProductIds` is authoritative: TIPDaily, TIPWars, TIPDots, **TIPPuzzle**, TIPStudio, TIPCoach, TIP7, TIP9. Four TIP Games, one TIP Studio, three TIP Training. Retain the same three section headings, no fourth pillar, no new TGN/Events/TIPDuel launchers, current marker semantics, mobile-first header and menu.
3. TIPPuzzle (`tippuzzle`) descriptor **Golf Logic Puzzles**; Heritage; status **Playable Preview**; normal row/link opens https://gavinolearygh.github.io/TIPPuzzle/ without query. No production URL, invented cPanel path or change to TIPDaily/Springhaven routing. Add matching accessible product icon (current `components/icons.mjs` lacks a TIPPuzzle entry) and descriptor fallback or explicit description. Keep row and Resume pill separate anchors; no nested links.
4. In `components/activity-row.mjs`, update the local pin/import to v1.2.0 and add `tippuzzle:"TIPPuzzle"` to the accessible name map. Existing activity-row wrapper's generic resumeId/source URLSearchParams and expiry timer can be reused. Ensure all module URLs that need refreshing are coherently versioned; preserve normal launch and existing activity behaviour.

## Activity Awareness

```js
// In the adopting Clubhouse only, after locally vendoring the pinned module.
// Guard localStorage access as it may throw before the consumer is called.
let activity = null;
try { activity = readProductActivity(localStorage, "tippuzzle"); } catch {}
if (activity) {
  const resume = new URL("https://gavinolearygh.github.io/TIPPuzzle/");
  resume.searchParams.set("resume", "1");
  resume.searchParams.set("activity", activity.resumeId);
  resume.searchParams.set("source", activity.sourceKey);
  // Assign href to the separate Resume pill, render label as text only.
  // Revalidate again on click, refresh/visibility/pageshow/storage/expiry.
}
```

Use the registry preview destination (the constant above illustrates the exact pinned route), never any metadata-supplied URL. The validated source key and ID target today's advertised puzzle. TIPPuzzle's 1.1.0 producer and direct-resume gate remain authoritative; no need to update its activity producer for this consumer adoption. It independently validates the same source fingerprint, date, expiry, frozen definition and nonempty unfinished board before opening. Invalid/stale direct resume lands home without starting a puzzle. Recency and fallback belong to TIPPuzzle; do not scan save keys or copy board state into Clubhouse. No shared storage writes (including status cleanup from Clubhouse), no save migration. Hidden pill must have no actionable href. Same browser/device/storage origin only; no cPanel migration and no authentication claim. Prior days remain available through TIPPuzzle's own archive.

If TIPPuzzle later adopts the authoritative registry, remove its temporary local registry overlay first (otherwise it would duplicate the official ID). Pin the generated module and validator together; preserve 270 puzzle definitions, all progress, direct resume, practice/tutorial and archive. This **is a separate product approval**, not part of Clubhouse adoption.

## Acceptance gates for the adopting Clubhouse

| Gate | Expected evidence |
|---|---|
| Registry adoption | Exactly eight launchers in approved order, 4/1/3 by pillar, correct name/Heritage/descriptor; all seven prior product records/routes/statuses unchanged. Exact Pages-host Daily preview policy preserved; no production TIPPuzzle destination. |
| Normal launch | TIPPuzzle row opens registered preview homepage. Separate Resume pill correctly labelled and has safe source/target URL. No stale href or focusable hidden pill when invalid. |
| Producer/consumer | Real saved nonempty today's daily, latest valid board and fallback, direct restore matches source without mutation; archive, practice/tutorial, complete/reset/blank/future not advertised; invalid request safe home. Test with isolated browser storage and pinned TIPPuzzle Pages/source. |
| Expiry/integrity | Exclusive midnight ET (including spring/fall DST); invalid date, unsupported day difficulty, wrong source/fingerprint, missing/expired/corrupt summary or denied storage hide pill. Refresh on expiry, visibility, pageshow, storage and click. |
| Legacy | All prior Dots, Wars Classic/Weekly and Daily Play 3/9/18 resume paths and normal rows continue to pass; no production or data changes. |
| UI | Mobile/desktop, keyboard/focus, accessible labels, 48px controls, icon and pill layout, no footer/bottom bar reintroduced, existing clubhouse return and hidden community links unchanged. |
| Delivery | Automated and browser tests, commit/version/pin, verify Pages workflow and preview; only after explicit Clubhouse approval. No live release. |

No TIPPuzzle, TIPClubhouse, TIPDaily, Springhaven, TIPmas, TIPWars, TIPDots, TIPStudio, TIPCoach, TIP7, TIP9, TIPDaily Platform or website changes authorized by the Core implementation itself.

**One ecosystem. Independent products. Shared standards.**
