# Daily Touch Contract 1.1.0 — ecosystem expansion (TIPCore 0.6.0)

Did you touch golf today? A device-local record of meaningful participation, not app usage, time spent, commercial activity, scores or proof of physical performance. Product owners attest the actual completion; TIPCore validates the record, not the game or player's claims.

## Wire and storage compatibility

This additive release deliberately retains the same seven fields, canonical UTC timestamp, America/New_York participation date, SHA-256 namespace ('tipcore.daily-touch.v1', product ID, activity type, opaque completion key), and IndexedDB database `tipcore.daily-touch.v1`, version 1, store `events`, keyPath `eventId`. No store migration, rewrite, import, delete, rekey, backfill or version upgrade. Original 1.0.0 directory is byte-identical; the expanded reader accepts exact original pilot events and new 1.1.0 events. Creating any of the three original types via 1.1.0 still emits a byte-equivalent **1.0.0** event. New producer records use **1.1.0**. A version/product/activity mismatch, extra fields, wrong registry pillar, foreign event prefix, invalid UTC/ET date or future instant is invalid. The schema and semantic validator are both authoritative; only the latter can check date semantics/clock.

`activityTypesFor(productId)` exposes the explicit allowlist; `QUALIFYING_ACTIVITIES` keeps scalar activity names for single-type products, with a frozen two-element array for TIPCoach. Registry membership alone cannot qualify. Studio has no entry. Stable IDs from legitimate original completion occurrences are transient local inputs, never ledger fields. SHA-256 deduplication is not authentication/security.

`createIndexedDBStore().record(event)` returns recorded, duplicate, conflict, invalid or unavailable; first committed event wins, differing retry cannot overwrite it. The read API and summary shape remain unchanged except summary contractVersion=1.1.0. Partial/unavailable status retains existing meaning, and an available empty ledger is a real local zero. No fallback pretending temporary memory is durable. ET midnight/DST and streak arithmetic are the exact prior implementation; one day across any number of events. Physical Safari and installed web app partitions remain intentionally separate, not an error to fix. Do not sync contexts/devices, use relay URLs, add telemetry, identify players or introduce an account/backend. Future My TIP may provide optional consented continuity only after separate approval.

## Qualification and integration

See [qualification matrix and source audit](../../docs/architecture/daily-touch/Daily-Touch-V1.1-qualification-matrix.md). Adapters accept product-confirmed facts at a new successful completion, return null for clearly ineligible activity, and may reject malformed input; always catch optional failures separately from gameplay/persistence. Expanded adapters require `directUserAction`, `newCompletion`, `persistedAndValidated`, `normalExperience` true; specific additional facts document the guard boundaries. Never build these flags from a URL or button alone. Use original product outcome and persisted/accepted transition. If retry cannot recover both identity and original completion instant reliably, suppress credit rather than fabricate it. No scans/backfills or rewards on restoration. Emit at actual qualifying completion, not render, app launch, leaderboard post or Continue. Day ownership of a competition is separate from participation; Springhaven requires a matching current challenge day.

```js
import {createIndexedDBStore,tip9Completion} from './daily-touch/1.1.0/index.mjs';
// After the third valid block and successful product-owned save/readback:
try {
  const event = await tip9Completion(verifiedProductFacts);
  if (event) await createIndexedDBStore().record(event);
} catch { /* optional local credit never prevents normal play */ }
```

Vendor only approved files locally from the immutable 0.6.0 release commit with matching Registry 2.0.0 generated module preserving relative paths, verify dist bundle hashes. Do not replace navigation, Activity Status 1.2.0, Course Data 1.0.0, design 1.1.0 or pilot pins. Do not ship source identifiers, scores, journal details, health data, save payloads or player IDs to TIPCore or Clubhouse.

## Compatibility gate

Old 1.0.0-only Clubhouse readers reject expanded records as partial and hide the compact streak. **Upgrade Clubhouse reader first** and verify service-worker/cache transition before any new producers. No rewriting old events or deleting new ones to roll back; if necessary stop new writing while keeping expanded reader. See [adoption sequence](../../docs/architecture/daily-touch/Daily-Touch-V1.1-adoption-roadmap.md) and [Clubhouse handoff](../../docs/architecture/daily-touch/TIPClubhouse-V0.5.1-compatibility-handoff.md).

`npm run check` includes legacy suite, expanded synthetic compatibility, baseline hashes and schema parity. Browser harnesses run old and expanded IndexedDB assertions in Chromium/WebKit. All consumer integrations require separate approval and preview-specific testing; physical iOS/Android Home Screen verification remains a consumer gate.
