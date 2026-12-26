# Daily Touch 1.2.0 — Range Arena and historical identity

The seven-field event remains unchanged. The contract now accepts three wire versions: the original pilots stay 1.0.0; the five established expansion products (including retired campaign ID `tipwars`) stay 1.1.0; only `tipwars-arena:match-completed` emits 1.2.0. The contract-owned activity, pillar and ordering tables no longer derive eligibility from discovery. The historical campaign ID must never be removed or merged with Arena. Both IDs share the games pillar but represent distinct histories. The same SHA-256 domain and original inputs produce identical historical event IDs. A hash is not evidence of genuine play.

| Product | Activity | Event version |
| --- | --- | --- |
| TIPPuzzle | daily-puzzle-completed | 1.0.0 |
| TIPDots | hole-completed | 1.0.0 |
| TIP7 | guided-session-completed | 1.0.0 |
| TIPLinks | hole-completed | 1.1.0 |
| TIPDaily Springhaven | daily-challenge-hole-completed | 1.1.0 |
| TIPWars (legacy) | campaign-day-completed | 1.1.0 |
| TIPCoach | drill-completed / coaching-journal-entry | 1.1.0 |
| TIP9 | practice-session-completed | 1.1.0 |
| TIPWars (Arena) | match-completed | 1.2.0 |

No TIPStudio/TIPTour qualification. No automatic historical conversion. Do not record legacy events from Arena or vice versa. Existing `tipcore.daily-touch.v1` IndexedDB, database version 1, `events` store keyed by `eventId`, original event IDs, date/time calculation, transaction and summary rules remain unchanged. No migration, deletion, rewrite, backfill or cross-context synchronization. Old readers report partial when they encounter an Arena event. Reader-first is mandatory; roll back the producer rather than the reader after new events exist.

## Reference adapter
`arenaCompletion(facts,{now})` in adapters.mjs accepts product-confirmed (not independently authenticated) facts from a new ordinary match's final accepted engine revision. Play 3 is `play-3`, Play 9 is `front-nine` in the engine. Facts: normalExperience, mode normal-match, directUserAction, newCompletion, persistedAndValidated, restored false, previousPhase playing/final-reply, phase complete, turn null, finalReply false, outcome player/tip/halved, equal positive playerShots/tipShots, revision and previousRevision, playerFound/tipFound, stable completionKey and canonical UTC completedAt. The engine is authoritative. This reference checks consistent evidence, not underlying boards, authenticity or scoring. Nonqualifying/invalid facts return null. Send only the minimal event to the store. Treat unavailable receipt/storage or conflict as no new credit, not a gameplay failure. No restored completed matches, developer paths, partial holes, animations or duplicate callbacks qualify.

`npm run check` materializes `dist/daily-touch/1.2.0/` and `dist/registry/`. Prior 1.0/1.1 runtime source bytes are preserved. They depend on the original menu membership; **never combine them with 2.1 registry**. Generated compatibility bundles are under `dist/compatibility/registry-2.0.0/`, including the pinned registry and both old readers with their original relative paths. Existing consumer copies require no change except approved reader adoption. Use manifest hashes and commit pin; do not import old source slices directly against the active generated registry.

See [transition architecture](../../docs/architecture/tipwars-transition/transition.md), [Clubhouse handoff](../../docs/architecture/tipwars-transition/TIPClubhouse-adoption.md) and [TIPWars handoff](../../docs/architecture/tipwars-transition/TIPWars-adoption.md).
