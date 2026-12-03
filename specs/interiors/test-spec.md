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
| T-008 | `CITY-INTERIORS-R004.1` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-interiors/test-001.test.ts::Generate building rooms generates rooms in a building`: a building gets rooms that meet their template minimum sizes. |  |
| T-009 | `CITY-INTERIORS-R004.2` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-interiors/test-003.test.ts::Place interior furniture places furniture`: furniture is placed in a room and counted. |  |
| T-010 | `CITY-INTERIORS-R005.1` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-interiors/test-002.test.ts::Navigate interior rooms navigates between connected rooms`: a walker moves to a connected room. |  |
| T-011 | `CITY-INTERIORS-R005.2` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-stairs/test-001.test.ts::Generate building stairs generates stairs between floors`: a staircase joins two floors. |  |
| T-012 | `CITY-INTERIORS-R005.3` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-stairs/test-003.test.ts::Navigate stairs navigates up stairs`: a walker climbs one floor. |  |
| T-013 | `CITY-INTERIORS-R005.4` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-stairs/test-002.test.ts::Place elevators places an elevator`: an elevator is placed and reaches its floors. |  |
| T-014 | `CITY-INTERIORS-R005.5` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-stairs/test-004.test.ts::Ride an elevator rides an elevator to target floor`: a ride ends on the target floor. |  |
| T-015 | `CITY-INTERIORS-R005.6` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-stairs/test-005.test.ts::Call an elevator calls nearest elevator`: the nearest elevator is called. |  |
| T-016 | `CITY-INTERIORS-R005.7` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-stairs/test-006.test.ts::Count building floors counts floors from staircases`: floors are counted from staircases. |  |
| T-017 | `CITY-INTERIORS-R008` | Browser | The fixtures of the child rows. (planned) | `e2e/interiors.browser.ts::enter_through_locked_door_and_leave`: the rollup holds when every child row holds. |  |
| T-018 | `CITY-INTERIORS-R008.1` | Unit | The fixture named by the test, seeded at 42. (planned) | `tests/game/buildings-doors/open.test.ts::open_a_door` (planned): a closed door opens within 0.6 s; a locked door refuses; a room door and an entrance share one state. |  |
| T-019 | `CITY-INTERIORS-R008.2` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-doors/test-002.test.ts::Close a door closes a door`: an open door closes. |  |
| T-020 | `CITY-INTERIORS-R008.3` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-doors/test-003.test.ts::Lock a door locks a door`: a door is locked. |  |
| T-021 | `CITY-INTERIORS-R008.4` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-doors/test-004.test.ts::Unlock a door unlocks a door with correct key`: the correct key unlocks the door. |  |
| T-022 | `CITY-INTERIORS-R008.5` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-doors/test-005.test.ts::Jam a door jams a door`: a door is jammed. |  |
| T-023 | `CITY-INTERIORS-R008.6` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-doors/test-006.test.ts::Destroy a door destroys a door with enough damage`: enough damage destroys the door. |  |
| T-024 | `CITY-INTERIORS-R008.7` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-doors/test-007.test.ts::Auto-close doors enables auto-close`: auto-close can be enabled. |  |
| T-025 | `CITY-INTERIORS-R008.8` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-doors/test-008.test.ts::Door sound effects plays open sound`: the open sound plays. |  |
| T-026 | `CITY-INTERIORS-R008.9` | Unit | The fixture named by the test, seeded at 42. (planned) | `tests/engine/interiors/doorWiring.test.ts::door_state_gates_room_graph_and_entry` (planned): a locked door removes its edge from the room graph; an unlocked exterior door sends `Exit` once. |  |
| T-027 | `CITY-INTERIORS-R008.10` | Browser | The fixture named by the test, seeded at 42. (planned) | `e2e/interiors.browser.ts::enter_through_locked_door_and_leave` (planned): the door refuses without the key, opens with it, auto-closes after 5 s, and the entry machine ends at `Outside`. |  |
| T-028 | `CITY-INTERIORS-R009` | Browser | The fixtures of the child rows. (planned) | `e2e/interiors.browser.ts::rooms_light_terminal_and_occupants`: the rollup holds when every child row holds. |  |
| T-029 | `CITY-INTERIORS-R009.1` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-interior-types/test-001.test.ts::Define room types defines an office room type`: a room type returns its definition. |  |
| T-030 | `CITY-INTERIORS-R009.2` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-interior-types/test-002.test.ts::Connect rooms creates a room connection`: two rooms are connected when allowed. |  |
| T-031 | `CITY-INTERIORS-R009.3` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-interior-types/test-003.test.ts::Furnish a room furnishes an office with furniture`: a room is furnished. |  |
| T-032 | `CITY-INTERIORS-R009.4` | Unit | The fixture named by the test, seeded at 42. | `tests/game/buildings-interior-types/test-004.test.ts::Make room interactive makes a room interactive`: a room is made interactive. |  |
| T-033 | `CITY-INTERIORS-R009.5` | Unit | The fixture named by the test, seeded at 42. (planned) | `tests/game/buildings-interiors/interact.test.ts::interact_with_interior_objects` (planned): a locker opens within 2 m and refuses beyond; a terminal shows its data. |  |
| T-034 | `CITY-INTERIORS-R009.6` | Unit | The fixture named by the test, seeded at 42. (planned) | `tests/game/building-interior/add-decorative-elements.test.ts::add_decorative_elements` (planned): decoration stays within 1 piece per 6 m2 and leaves the walkway clear. |  |
| T-035 | `CITY-INTERIORS-R009.7` | Unit | The fixture named by the test, seeded at 42. (planned) | `tests/game/buildings-interiors/lighting.test.ts::light_interior_rooms` (planned): a lit room has its fixtures on; a dark parcel gives lights off; dimming scales every light. |  |
| T-036 | `CITY-INTERIORS-R009.8` | Unit | The fixture named by the test, seeded at 42. (planned) | `tests/game/buildings-interiors/npcs.test.ts::spawn_interior_npcs` (planned): a room accepts 6 occupants and refuses the 7th. |  |
| T-037 | `CITY-INTERIORS-R009.9` | Unit | The fixture named by the test, seeded at 42. (planned) | `tests/game/buildings-interiors/visibility.test.ts::detect_interior_visibility` (planned): a closed door blocks sight; an open door and a glass wall allow it. |  |
| T-038 | `CITY-INTERIORS-R009.10` | Unit | The fixture named by the test, seeded at 42. (planned) | `tests/engine/interiors/roomWiring.test.ts::generation_runs_each_stage_once_and_is_deterministic` (planned): two runs at one seed give equal rooms and lights; each stage runs once. |  |
| T-039 | `CITY-INTERIORS-R009.11` | Browser | The fixture named by the test, seeded at 42. (planned) | `e2e/interiors.browser.ts::rooms_light_terminal_and_occupants` (planned): rooms show furniture and decoration, a terminal shows data, a light toggles and at most 6 occupants stand in each room. |  |

## Negative and boundary cases

- A footprint too small for its template's required rooms yields a single-room interior with the template's front room only.
- Two furniture pieces whose boxes overlap fail the placement test.
- A door with no 0.9 m clear path to every room centre fails the walkway test.
- An interior prop that shows data shows an honest empty state when its read is empty or failed.
- `EnterBuilding` on a building with no interior shows `No entry` and keeps the mode.

## Quality and release proof

`pnpm test -- tests/engine/interiors` covers every row. `e2e/golden.browser.ts` renders one cutaway per template at the top-down camera of `CITY-KIT-R012`.

