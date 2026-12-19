# TIPDaily Platform V0.1B — Multi-Course Foundation implementation handoff

**19 December 2026 | TIPCore 0.2.0 / Course Data Contract 1.0.0 | Roadmap revision 2**

This handoff completes the TIPCore-only workstream. V0.1B and the subsequent independent V0.2A engine extraction are approved as sequential tasks for the dedicated TIPDaily Platform workstream; neither is implemented by this documentation update. V0.1B must pass its acceptance gate before extraction begins. See the [revised roadmap](TIPDaily-Platform-roadmap.md).

## Approved inputs

- Platform baseline: [V0.1A commit 0f474b28](https://github.com/GavinOLearyGH/TIPDailyPlatform/tree/0f474b28) (0.1.0-alpha.1). Existing Pages: https://gavinolearygh.github.io/TIPDailyPlatform/.
- Source: [TIPCore repository](https://github.com/GavinOLearyGH/TIPCore). Select the [immutable 0.2.0 implementation commit 72b611e9dcf4b3d46fa4c9e799623980d3314aed](https://github.com/GavinOLearyGH/TIPCore/tree/72b611e9dcf4b3d46fa4c9e799623980d3314aed), not mutable main or this documentation-only revision. Verify bundle SHA-256 manifest; vendor `course/1.0.0/` locally with provenance. Preserve Platform's existing 0.1.7 shared UI/registry/Activity pins, 1.1.0 design, no runtime fetch/CDN. The course slice may be independently pinned at 0.2.0.
- Pinned Springhaven reference engine 0.3.0-8fab16d21f (reference-only; source b19a34243c050cda1acfbd1901477c6a7e0c462e). Do not integrate/extract it in V0.1B. The fixture engine descriptor identity is not this engine. V0.2A extracts neutral technology once into a separately versioned engine module owned by TIPDaily Platform; no ongoing Springhaven dependency, synchronization, data sharing or automatic backports.

## V0.1B approved scope

1. Review the [contract reference](../../course/1.0.0/README.md) and schema files. Record exact Core source SHA and course module version/hash in Platform's release manifest. Vendor local pure module and only approved synthetic fixtures. Verify package/asset checksums and exact fixture provider/build from independently pinned configuration. No new product menu/registry/Activity changes.
2. Implement a neutral course catalog and explicit course selection/route resolver, stable ID separate from slug. Load two fake course IDs, both owning local numbers 1, 2, 3; allow current/historical revisions. Unknown explicit course, route, layout, version, engine/provider, digest or missing archived artifact must fail safely: no Springhaven/default fallback. Package archive/context is immutable. Do not use live data or call network.
3. Create frozen synthetic course and condition contexts with a deterministic explicit clock. Demonstrate same local date/mode on each course, independent identities, exact UTC windows, pinned tees/pins/geometry/policies/build. Publish one synthetic competition per occurrence independently of package version. New A revision does not reopen official attempts; restore old context by exact reference. Reject mismatched context/digest and expired competitive activity.
4. Demonstrate simulated persistence and isolation under reserved `tipdaily-platform.preview.v1:` only. Derive from trusted realm/course/record/parents using `previewRecordKey`; validate retrieved envelope using `assertScopeMatch` and previously validated context. No legacy keys, no shared save data, no production DB. If using browser storage, fail safely when storage unavailable/quota/corrupt, handle same-origin Pages collision, no cross-product reads. Enforce per-course/occurrence unique simulated official attempt and explicit record revision/compare-and-set logic; prevent stale writes. Prefer in-memory synthetic data where adequate.
5. Mock policy interface for public guest, private, hybrid and event-specific projections. Validate complete lineup plus resource/action/realm/time, never represent as security or authentication. No real private asset, entitlement, membership data or real player identity. Check explicit Pages build file allowlist and all transitive references; only harmless synthetic material or independently approved public assets. Contract public-package admission rejects a full restricted manifest; fixture B descriptors/rules are invented development-only inputs. Do not include restricted-package mock full manifest in a public course-discovery projection; keep mock policy tests in local/CI development build. Recheck public artifact inventory before any Pages deployment.
6. Maintain the V0.1A mobile-first header, crest, focus behaviour and responsive layout; use DS V1.1 only for any new synthetic catalogue screens. Accessibility, touch targets, keyboard and mobile/desktop preview verification. Do not add TIPLinks as a standalone application. No production course routes or navigation changes.
7. Preserve Activity Status 1.1.0, existing Springhaven save keys `irish-par-{mode}:YYYY-MM-DD`, `tipcore.activity.v1.tipdaily`, Clubhouse and universal menu. Future resume descriptor is testable only in the Platform's own synthetic context; publish no shared activity and deploy no consumer.

## Acceptance gate

| Area | Pass condition |
|---|---|
| Provenance | Exact TIPCore 0.2.0 immutable source, contract 1.0.0, local vendor plus verified checksums; Springhaven reference untouched |
| Identity/catalog | Two synthetic courses same local numbers different stable IDs; explicit route rejects unknown/ambiguous course; archived package A v1.0.0 resolves exactly after v1.1.0 |
| Competition | Same day, mode and synthetic subject on A/B independently scoped; revision cannot create duplicate official attempt; daily/event windows exclusive |
| Context | Full package/build/geometry/conditions/clock/lineup pinned and frozen; altered/missing dependency fails; historical reads use archived context |
| Time | New York & Dublin distinct dates at one UTC instant; 23/25h DST; ambiguous/missing midnight fails closed |
| Persistence | Scoped keys, expected envelopes, attempt uniqueness, wrong course/deployment/attempt/hole denial; storage failures safe; no legacy reads/writes |
| Mock access | Public guest, private grant, hybrid whole-lineup, event scope+expiry and deny unknown; no auth or security claims, no real private content/credentials |
| Packaging/UI | Explicit allowlist, no production calls/URLs/data/real geometry; mobile/desktop and keyboard/touch smoke; preserve V0.1A UI and all other apps |
| Regression | Platform baseline 8 tests plus new contract-integration tests; deterministic distribution; use exact reference read-only; no unapproved deployments |

Record test counts, source and dist checksums, preview URL, unresolved limitations, and delivery status. Push only the approved Platform preview implementation, not live website, Springhaven, TIPmas, or other repositories. Commit and verify V0.1B before beginning V0.2A; stop and report any blocking gate failure.

## Not approved within V0.1B

Real playable engine, extraction, scoring/leaderboards or competition service, TIPLinks hole design, real course catalogs/assets, auth/My TIP, database, production links/services, migrations, player or membership records, shared activity publication/Clubhouse consumer, real private hosting or memberships. Existing Springhaven and TIPmas remain completely separate and protected. Extraction is prohibited within V0.1B, but approved for the next independent V0.2A milestone after its exit gate passes. V0.2B generic course construction/loading framework, V0.3 synthetic playable proof and V0.4 TIPLinks require separate approval.

**One ecosystem. Independent products. Shared standards.**
