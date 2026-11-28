# CITY-INTERIORS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-INTERIORS-R001` | Unit | The built catalog. | `tests/kit/catalog.test.ts::interior_pieces_on_the_grid`: every `interior.*` family is present, on the grid, and inside the `interior` budget. |  |
| T-002 | `CITY-INTERIORS-R002` | Unit | The mapping catalog forms marked enterable. | `tests/engine/interiors/templates.test.ts::every_enterable_form_has_a_template`: each enterable form has a template; each template's furniture families exist in the kit. |  |
| T-003 | `CITY-INTERIORS-R003` | Unit | Generate and render each template at seed 42. | `tests/engine/interiors/look.test.ts::cutaway_density_clearance_and_sign`: facing walls are cut at 1.0 m; density is at least 1 per 4 m2; no overlap; every door reaches every room centre with 0.9 m clearance; the sign text equals the form label. |  |
| T-004 | `CITY-INTERIORS-R004` | Unit | Generate twice for one building; generate for buildings of 3.2, 6.4 and 12 m. | `tests/engine/interiors/generate.test.ts::deterministic_floors_and_rooms`: identical interiors for the same seed; 1, 2 and 3 floors. |  |
| T-005 | `CITY-INTERIORS-R005` | Unit | A 3-floor interior; a path from a top-floor room to a ground-floor door. | `tests/engine/interiors/nav.test.ts::paths_across_floors_and_exit_by_any_door`: the path uses the stairs; reaching the door sends `ExitBuilding`. |  |
| T-006 | `CITY-INTERIORS-R006` | Unit | A stub source with 3 audit events, then a failed read. | `tests/engine/interiors/data.test.ts::props_follow_source_and_show_empty_states`: the board shows 3 cards, then the empty state. |  |
| T-007 | `CITY-INTERIORS-R007` | Unit | All 12 state and event pairs; one building with no template. | `tests/engine/interiors/entry.test.ts::every_edge_and_no_entry`: 4 edges hold; 8 pairs raise `IllegalInteriorTransition`; the building shows `No entry`. |  |

## Negative and boundary cases

- A footprint too small for its template's required rooms yields a single-room interior with the template's front room only.
- Two furniture pieces whose boxes overlap fail the placement test.
- A door with no 0.9 m clear path to every room centre fails the walkway test.
- An interior prop that shows data shows an honest empty state when its read is empty or failed.
- `EnterBuilding` on a building with no interior shows `No entry` and keeps the mode.

## Quality and release proof

`pnpm test -- tests/engine/interiors` covers every row. `e2e/golden.browser.ts` renders one cutaway per template at the top-down camera of `CITY-KIT-R012`.

