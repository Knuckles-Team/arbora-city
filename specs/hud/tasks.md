# CITY-HUD — Tasks

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

Each task is one atomic change. A task is a function or a test file. A task must compile.

| # | Task | Depends on | Spec row |
|---|---|---|---|
| T001 | Add prose formatting functions in `src/engine/core/ui.ts`: `provenanceLabel()`, `stateLabel()`, `budgetLabel()`, `modeLabel()` | — | FR-001, FR-006 |
| T002 | Add `tests/engine/hud/prose.test.ts` verifying all formatting functions produce operator-facing prose, never raw enums | T001 | FR-001, FR-006 |
| T003 | Add DOM fragment creation for the mode badge in `ui.ts` with `role="status"` and `aria-live="polite"` | T001 | FR-006, FR-008 |
| T004 | Add DOM fragment creation for the stat bar in `ui.ts` with sections for mode, connectors, speed, time, quality | T003 | FR-003 |
| T005 | Add `tests/engine/hud/statbar.test.ts` verifying all five sections render | T004 | FR-003 |
| T006 | Add DOM fragment creation for the mode badge in `ui.ts` with proper ARIA attributes | T003 | FR-006 |
| T007 | Add DOM fragment creation for the feed panel in `ui.ts` with `role="log"` and `aria-live="polite"` and the simulated badge | T004 | FR-002 |
| T008 | Add `tests/engine/hud/feed.test.ts` verifying bounded ring and simulated badge | T007 | FR-002 |
| T009 | Add DOM fragment creation for the inspector panel in `ui.ts` with sections for character and building data | T007 | FR-001 |
| T010 | Add `tests/engine/hud/inspector.test.ts` verifying character inspector, building inspector and removed entity | T009 | FR-001 |
| T011 | Add DOM fragment creation for the legend overlay panel in `ui.ts` derived from the encoding table | T004 | FR-005 |
| T012 | Add `tests/engine/hud/legend.test.ts` verifying legend rows match encoding table | T011 | FR-005 |
| T013 | Add DOM fragment creation for the caption panel in `ui.ts` with `aria-live="polite"` and at most 3 simultaneous captions | T004 | FR-007 |
| T014 | Add `tests/engine/hud/captions.test.ts` verifying key lookup, directional info and muted mode | T013 | FR-007 |
| T015 | Add DOM fragment creation for the tour overlay in `ui.ts` with step navigation and skip button | T004 | FR-004 |
| T016 | Add `tests/engine/hud/tour.test.ts` verifying first-visit, skip, re-open and session storage | T015 | FR-004 |
| T017 | Wire all HUD panels to their data sources in `ui.ts`: selected changes → inspector, event bus → feed, mode → badge, cues → captions | T001, T003, T007, T009, T013, T015 | All |
| T018 | Add `tests/engine/hud/wiring.test.ts` verifying data flows to panels | T017 | All |
| T019 | Add ARIA roles and labels to all HUD panels: inspector, feed, stat bar, legend, tour, captions | T003, T007, T009, T011, T013, T015 | FR-008 |
| T020 | Add `tests/engine/hud/accessibility.test.ts` verifying every panel has a role and a name | T019 | FR-008 |
| T021 | Add `e2e/hud.browser.ts` Playwright suite testing the full HUD integration | T017 | All |
| T022 | Add `specs/hud/test-spec.md` covering all HUD rows | T017 | All |
