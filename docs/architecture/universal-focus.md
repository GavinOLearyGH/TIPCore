# Universal Focus Management — TIPCore 0.1.4
Design System 1.1.0 amendment, 18 December 2026.

## Contract
- Adopt the local `design/focus.css` slice; mark the document `data-tip-focus="0.1.4"`, load it after product CSS. Do not change the menu or registry pin to adopt focus.
- Screen transitions retain their existing semantic heading/landmark focus and `tabindex="-1"`. Use `focus({preventScroll:true})` after the visible content is ready; keep the active element for announcement. Noninteractive custom transition targets may opt in with `data-tip-focus-target` and `tabindex="-1"`. Never blur them to remove an outline. If tabindex is temporary, restore it only after natural focus departure; removing it immediately can blur the heading in Chromium.
- Interactive native controls, links, keyboard-tabbed cards, role-based controls and navigation use :focus-visible with a 3px outline and 3px offset. Theme token `--tip-focus`: Heritage deep green, Competition gold, Development lime. Use `--tip-focus-color` only for a contrasting approved surface; adjust width/offset where clipping would hide focus. Native inputs may still display focus following touch. Do not remove default focus on non-opted-in elements.
- Keep logical keyboard order, native semantics, accessible names, dialog trapping where modal, Escape/close behavior, and return focus to the invoking control (or a meaningful fallback if it no longer exists). A selection border is not a keyboard focus indicator. Forced-colors uses the system Highlight colour.
- Do not introduce global :focus outline suppression, blur hacks, focus traps for nonmodal UI, a runtime CDN, or a storage dependency.

## Audit and preview scope
| Product | Existing behavior | 0.1.4 integration |
|---|---|---|
| TIPClubhouse | Global ring and main suppression; section shortcuts | Remove broad/local suppression; shared rule; retain menu restoration |
| TIPDaily | Focuses destination headings/section; practice hole jump previously removed temporary tabindex before natural blur; gold/inset nav | Preview homepage, practice catalogue and Cross Country setup opt in; club theme gold and inset compact nav retained; hole jump keeps focus until natural blur. Shared course gameplay/releases, embedded events and TIPmas are excluded to protect live gameplay/event scope. |
| TIPWars | Gold rings; visually hidden profile radio uses card proxy | Shared rule, preserve visible radio-card focus proxy with focus token |
| TIPDots | Result heading focus; native dialogs; green rings and dark table | Shared rule; light cream ring on deep green table; selection outlines preserved; lab adopts same policy |
| TIPStudio | Main programmatic focus and broad rule | Replace local suppression with shared rule |
| TIPCoach | Main and answer heading focus; separate suppression | Shared rule; retain focus calls and cache new local stylesheet in Coach shell |
| TIP7 / TIP9 | Programmatically focused headings for practice transitions | Shared rule; retain all focus calls, engines and saved progress |

Release boundary: Preview only, independent releases and existing local menu/registry versions. No production site, data, API, scoring, storage, or TIPmas files changed. Physical iOS Safari/VoiceOver and Android Chrome sign-off is required before production release. Automated WebKit/Chromium tests supplement, not replace, real-device and AT testing.
