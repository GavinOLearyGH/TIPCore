# TIPDaily Platform — development roadmap (revision 2)

**Agreed 19 December 2026 | Governing strategy: The Irish Par 2027 Strategic Product Plan V1.5 | TIPCore 0.2.0 / Course Data Contract 1.0.0**

## Permanent architecture principle

Springhaven is the founding proof of engagement, a protected, independently maintained and deployed product. TIPDaily Platform is a fresh scale-out product with a separate repository, engine, data, course packages, competitions, release process and deployment. The Springhaven reference source is a one-time, read-only extraction and comparison baseline (engine build `0.3.0-8fab16d21f`, source commit `b19a34243c050cda1acfbd1901477c6a7e0c462e`). No fork synchronization, runtime import/fetch, shared persistence, automatic backport, production migration, shared deployment or requirement for future engine parity between products. Future Springhaven changes, if ever desired, require their own approval; the new Platform can evolve independently.

TIPDaily Platform owns its engine in an independently versioned local module within its own repository initially. Consider extracting a separate engine repository only when there is a demonstrated multi-consumer need. TIPCore remains the owner of neutral course contracts, validators, design and activity standards, not physics, UI gameplay, course editing or production services. The course package owns course-specific configuration/geometry/rights. Learn from Springhaven; adopt proven, rights-cleared neutral game technology rather than clone its course, administrative implementation or production systems.

## Roadmap and gates

| Milestone | Status / authority | Scope and evidence |
|---|---|---|
| V0.1A — Project Foundation | Complete; `0f474b28` | Independent repo, local TIPCore pin, pinned read-only Springhaven baseline, Pages preview; 8 baseline tests reported. |
| TIPCore 0.2.0 — Course Data Contract 1.0.0 | Complete; `72b611e9dcf4b3d46fa4c9e799623980d3314aed` | 92/92 automated tests, 36 protected files unchanged, successful GitHub Actions; browser runtime not verified in TIPCore environment. |
| V0.1B — Multi-Course Foundation | Approved as next Platform workstream task | Adopt pinned course slice and two neutral synthetic packages; catalog, exact immutable contexts/history, course/realm/competition-scoped simulated records, time zones, mock policy and public artifact gates; mobile browser/regression tests; push Platform Pages only. Exit: all required gates in handoff pass, document commit, exact pins, test results and preview. No engine extraction in V0.1B. |
| V0.2A — Independent Engine Extraction | Approved to follow successful V0.1B; separate milestone/commit | Audit and extract rights-cleared neutral round/physics/club/timing/impact/putting/wind/rendering primitives from pinned read-only baseline. Own a fresh local versioned engine and provider interface. Separate engine rules/geometry inputs from course configuration; no Springhaven-specific numeric ID, routes, global world, time, data or services. Establish deterministic parity vectors against reference for intended retained behavior; document deliberate changes and residual assumptions. Exercise at least two neutral synthetic geometry/context inputs with identical engine build. No real course geometry, gameplay deployment on protected products, real competition service, TIPLinks construction, auth or production data. Exit: independent build (offline/local, no Springhaven repo/runtime/service required), exact engine build/digest and provenance, parity evidence, fixture regression, isolation and reproducible tests. Stop and report if extraction/parity cannot meet these gates; do not silently change physics. |
| V0.2B — Generic Course Construction and Loading Framework | Future approval | Develop reusable standalone/connected-world provider and neutral tools for creating/loading valid holes, tees, pins, terrain and layouts; validate contract and assets; no real course design yet. |
| V0.3 — Multi-Course Playable Proof of Concept | Future approval | Playable neutral synthetic courses using the same independent engine; isolated rounds, rules and restoration; responsive and device verification. |
| V0.4 — TIPLinks | Future approval | Original course design/construction after engine, provider and gameplay gates. |

The milestone split refines the earlier V0.2 shared-engine phase, not the approved strategic direction. V0.1B and V0.2A are separate releases and test gates in the dedicated TIPDaily Platform workstream, not changes to TIPCore or Springhaven. V0.2B onward requires a new decision. Keep the Platform preview separate from public production, and do not connect Clubhouse, activity status, real databases, membership or commercial assets. Continue to vendor shared components locally with exact source and integrity references.

## References

- [TIPCore 0.2.0 implementation commit](https://github.com/GavinOLearyGH/TIPCore/tree/72b611e9dcf4b3d46fa4c9e799623980d3314aed)
- [V0.1B implementation handoff](TIPDaily-Platform-V0.1B-handoff.md)
- [ADR-002 — Course Data Contract](ADR-002-course-data-contract.md)
- [TIPDaily Platform V0.1A baseline](https://github.com/GavinOLearyGH/TIPDailyPlatform/tree/0f474b28)

**Springhaven proved the concept. TIPDaily becomes the platform. One maintained new-platform engine. Independent courses. Independent communities. Shared innovation.**
