# CITY-INTERIORS — Tasks

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

Each task is one atomic change. A task is a function or a test file. A task must compile.

| # | Task | Depends on | Spec row |
|---|---|---|---|
| T001 | Add `src/engine/interiors/templates.json` with templates for all 7 landmarks (Arbora Gateway, Medulla Hall, Meristem Workshop, Overstory Exchange, Scion Interchange, Tuig Terminal, Axil Cockpit) | — | FR-002 |
| T002 | Add `src/engine/interiors/templates.ts` with `templateFor(formId)` function | T001 | FR-002 |
| T003 | Add `tests/engine/interiors/templates.test.ts` verifying each landmark template has the correct rooms, sizes and sockets | T002 | FR-002 through FR-007 |
| T004 | Add `src/engine/interiors/templates.json` with 7 connector recipe templates | T001 | FR-008 |
| T005 | Add `tests/engine/interiors/templates.test.ts` verifying connector recipes (≥ 2 rooms each, connected room graph, sockets) | T004 | FR-008 |
| T006 | Add `src/engine/interiors/generate.ts` with `generateInterior(building, seed)` that picks the template and sizes rooms | T002 | FR-004 |
| T007 | Add `src/engine/interiors/generate.ts` multi-floor stacking: 1 to 3 floors by building height | T006 | FR-004 |
| T008 | Add `tests/engine/interiors/generate.test.ts` verifying deterministic generation, 1/2/3 floors, same seed = same interior | T007 | FR-004 |
| T009 | Add `src/engine/interiors/render.ts` with cutaway renderer: cut walls at 1.0 m, density/overlap/walkway checks | T006 | FR-003 |
| T010 | Add `tests/engine/interiors/look.test.ts` verifying cutaway rules: wall cut, density, overlap, walkway, sign | T009 | FR-003 |
| T011 | Add `src/engine/interiors/nav.ts` with room graph and path finding through doors and stairs | T009 | FR-005 |
| T012 | Add `tests/engine/interiors/nav.test.ts` verifying path across floors and exit by any door | T011 | FR-005 |
| T013 | Add `src/engine/interiors/entry.ts` with `InteriorEntryMachine` (Outside → FadingIn → Inside → FadingOut → Outside) | — | FR-007 |
| T014 | Add `tests/engine/interiors/entry.test.ts` verifying every edge, 8 illegal transitions, and no-entry for buildings without templates | T013 | FR-007 |
| T015 | Add `src/engine/interiors/data.ts` with `bindInteriorData(form, source)` for landmark props with empty states | T009 | FR-006 |
| T016 | Add `src/engine/interiors/data.ts` connector data binding for connector recipe props | T015 | FR-008 |
| T017 | Add `tests/engine/interiors/data.test.ts` verifying landmark props follow source and show empty states, connector props work too | T015, T016 | FR-006, FR-008 |
| T018 | Wire interiors entry to avatar controller: `avatar.send(EnterBuilding)` → `entry.transition` | T013 | All |
| T019 | Add `e2e/interiors.browser.ts` Playwright suite testing interior entry, navigation, prop data | T009, T018 | All |
| T020 | Add `specs/interiors/test-spec.md` covering all interiors rows | T001 | All |
