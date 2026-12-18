# Phase 4 — approved preview rollout

18 December 2026. All products remain independent. Pinned bundle: TIPCore 0.1.0 / Registry 1.0.0 / Design 1.1.0, foundation commit `873bdc1b655e435b35437dbdcf5ae9e1a2642d46`. Registry 1.0.1 updates only evidence and release metadata. Do not revendor solely for this metadata change.

| Product | Baseline | Release commit | Validation | Pages deployment |
|---|---|---|---|---|
| TIP7_v0.1 | `a5a31eb4eeca4b4b218e45b5a5d81c4d14ba1d0f` | `7d9e9559d04db1672f07c88904157d46d02445c0` | [CI](https://github.com/GavinOLearyGH/TIP7_v0.1/actions/runs/50356948626) | [Pages](https://github.com/GavinOLearyGH/TIP7_v0.1/actions/runs/50357244742) |
| TIPWars | `143bc751111bc428e81ed426bb25ceebb7bfe64e` | `9717a64595ba87fc38de9d04a29b43215a974a37` | [CI](https://github.com/GavinOLearyGH/TIPWars/actions/runs/50356958712) | [Pages](https://github.com/GavinOLearyGH/TIPWars/actions/runs/50357240254) |
| TIPOS_V3.0 | `49c36aa44a74497f3806b6db32d40430c488d992` | `b856864e9a09b648f5b4eeaaec63388727113431` | [CI](https://github.com/GavinOLearyGH/TIPOS_V3.0/actions/runs/50356965420) | [Pages](https://github.com/GavinOLearyGH/TIPOS_V3.0/actions/runs/50357306071) |
| TIP9_v0.1 | `fa45d2b78b58f7bc428cdc5b6b5be843b4b876b7` | `ebc7730d757292068ac051562683f5dabef5ca46` | [CI](https://github.com/GavinOLearyGH/TIP9_v0.1/actions/runs/50356964881) | [Pages](https://github.com/GavinOLearyGH/TIP9_v0.1/actions/runs/50357248930) |
| TIP_Website_v3.2.3 | `acdb45f9a3aec03115db81477e5f21b26cd0ef5f` | `3b33f88a1b47fd27e8fc671428b025d476f6a66b` | [CI](https://github.com/GavinOLearyGH/TIP_Website_v3.2.3/actions/runs/50357159103) | [Pages](https://github.com/GavinOLearyGH/TIP_Website_v3.2.3/actions/runs/50357437381) |

TIPDots pilot: [CI](https://github.com/GavinOLearyGH/TIPDots/actions/runs/50354659295), [Pages](https://github.com/GavinOLearyGH/TIPDots/actions/runs/50355141953).

Preservation: TIPDaily folder and related service code unchanged; TIPCoach root worker still explicitly excludes other app paths. TIPDaily live and TIPmas frozen; website production unchanged. TIP7/9 active practice guards and TIPWars/Coach draft guards retained. Preview menus use official public destinations, not implicit Pages-only test redirects. Website TIPDots listing is text-first pending an approved game capture. Manual device and visual sign-off outstanding; automated Chrome/WebKit not a physical device certification. Rollback independently using each release commit without changing player storage.
