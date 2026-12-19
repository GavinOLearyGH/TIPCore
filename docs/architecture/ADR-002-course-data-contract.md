# ADR-002 — Independent versioned course data contract

Status: Accepted and implemented in TIPCore 0.2.0, 19 December 2026.
Governing strategy: The Irish Par 2027 Strategic Product Plan V1.5.
Supersedes no existing Registry, Activity Status, focus or vendored component standard.

## Decision

Introduce independent Course Data Contract 1.0.0 with strict schema/semantic checks, immutable content-addressed course package and round context, course/deployment-scoped occurrences and data, local calendar, mock future access interfaces and neutral future resume reference. Contract code and reproducible synthetic fixtures are vendored from a pinned TIPCore commit. TIPDaily Platform alone owns the real gameplay engine, loader, competition execution, storage, routing, scoring, permissions enforcement and administration. Each course owner maintains versioned course definitions, rights and branding. My TIP is future optional identity; Clubhouse remains product discovery and future authorized activity resumption.

## Rationale

Existing Springhaven demonstrated engagement; single-course numeric holes, mode/date saves, geometry/world, weather, archive and community assumptions must not govern the independent scale-out product. TIPDaily Platform V0.1A commit 0f474b28 has no playable course, storage, integrated engine, network, auth or discovery. Keep it untouched by this release. Reference engine 0.3.0-8fab16d21f is pinned for later extraction/parity only. Course identity is separate from the product registry; package revisions never create a second official attempt. Exact historical package, geometry, conditions, context and engine are retained; reject missing dependencies rather than silently upgrade.

## Boundaries and consequences

No live changes, Springhaven migration, TIPmas, production data, auth, real course design or consumer integration. No forced registration. A package using existing approved provider/capability can be onboarded without engine modifications; new capabilities require separate review. Public Pages must never contain actual private assets/records; simulated access is not security. This contract provides scoped validation and reference keys, not DB or server authorization; consumers enforce transactions, scopes, lifecycle, actual eligibility and current permissions. Historical clock windows are pinned UTC instants; course IANA calendar governs new openings; ambiguous/skipped midnight fails closed. See the [contract](../../course/1.0.0/README.md) and [handoff](TIPDaily-Platform-V0.1B-handoff.md).

## Release

TIPCore 0.2.0 / Course Contract 1.0.0 / Registry 1.2.0 / Activity Status 1.1.0 / DS 1.1.0. Existing version pins unchanged. The locally built dist manifest records exact file hashes; no deployment. New schema version or incompatible provider/build must be explicitly reviewed.

## Roadmap clarification — 19 December 2026

Springhaven is a one-time read-only technology/parity reference, not a runtime, data or release dependency. After approved V0.1B isolation gates pass, V0.2A establishes an independently versioned engine module within TIPDaily Platform, without modifying Springhaven or requiring it to inherit future features/fixes. V0.2B generic construction/loading framework and later gameplay/course construction require separate approvals. See [roadmap revision 2](TIPDaily-Platform-roadmap.md). Documentation only; the Course Data Contract 1.0.0 implementation pin and all existing consumer pins remain unchanged.
