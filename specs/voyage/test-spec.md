# CITY-VOYAGE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-VOYAGE-R001` | Unit | The fixture named by the test. | `tests/engine/voyage/ships.test.ts::voyage_rollup`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-VOYAGE-R001.1` | Unit | The machine driven through every legal and three illegal edges. | `tests/engine/voyage/ship.test.ts::ship_machine_edges`: every listed edge succeeds; `Cruising -> Planned` refuses `ILLEGAL_VOYAGE_EDGE`; an unknown kind gives the unclassed shuttle and a feed line |  |
| T-003 | `CITY-VOYAGE-R001.2` | Unit | The shipped tree, an empty log and the recorded log `tests/fixtures/arbora/events.list.json`. | `tests/engine/voyage/determinism.test.ts::no_ships_without_events_and_replay_is_equal`: zero ships on an empty log; two replays give equal serialized flights; zero hits for banned calls and connector names; a planted `Math.random()` fails the scan |  |
| T-004 | `CITY-VOYAGE-R002` | Unit | The fixture named by the test. | `tests/engine/voyage/classes.test.ts::classes_rollup`: the rollup holds when every child row holds. |  |
| T-005 | `CITY-VOYAGE-R002.1` | Unit | Three activity entries with different durations and outcomes. | `tests/engine/voyage/classes.test.ts::courier_from_tool_call`: `duration_ms` of 500, 5000 and 60000 give 2, 5 and 20 s; outcomes give the three colours; the destination body is the moon of the serving pack |  |
| T-006 | `CITY-VOYAGE-R002.2` | Unit | Three jobs and one drift entry added then removed. | `tests/engine/voyage/classes.test.ts::freighter_from_ingest_job`: `batch_count` 0, 4 and 30 give lengths 3, 5 and 9; a drift entry holds the ship at the elevator and clearing it releases the ship |  |
| T-007 | `CITY-VOYAGE-R002.3` | Unit | A 10-node and a 1-node execution graph with 10 step events. | `tests/engine/voyage/classes.test.ts::capital_from_workflow_run`: a 10-node graph gives length 9 and 10 waypoints; a 1-node run is not a capital; each step event advances exactly one waypoint |  |
| T-008 | `CITY-VOYAGE-R002.4` | Unit | A stub tenant source with a provisioning state, then without. | `tests/engine/voyage/classes.test.ts::colony_ship_follows_provisioning`: a provisioning start launches one colony ship; completion lands it; with no provisioning source no colony ship exists |  |
| T-009 | `CITY-VOYAGE-R003` | Unit | The fixture named by the test. | `tests/engine/voyage/fuel.test.ts::fuel_rollup`: the rollup holds when every child row holds. |  |
| T-010 | `CITY-VOYAGE-R003.1` | Unit | Three runs with budgets and one without. | `tests/engine/voyage/fuel.test.ts::fuel_gauge_follows_budget`: used 0, 85 and 95 percent of the budget give 10, 2 and 1 segments with the colours white, amber and red; a run with no budget has no gauge and the label; cost 50 percent shows a half thin gauge |  |
| T-011 | `CITY-VOYAGE-R003.2` | Unit | A run reaching fuel 0 with a termination reason, then a raised budget. | `tests/engine/voyage/fuel.test.ts::empty_tank_coasts_and_never_destroys`: speed is 100, 50 and 25 percent after 0, 2 and 4 s of an empty tank; the label shows the run's reason; a larger budget restores speed; the scene holds no destroy effect |  |
| T-012 | `CITY-VOYAGE-R004` | Unit | The fixture named by the test. | `tests/engine/voyage/routes.test.ts::routes_rollup`: the rollup holds when every child row holds. |  |
| T-013 | `CITY-VOYAGE-R004.1` | Unit | Two catalog servers, one loaded, and a connection state change. | `tests/engine/voyage/routes.test.ts::warp_gate_follows_multiplexer_state`: a 30-tool server has a 12-segment ring; loaded gives lit, unloaded dark, `disconnected` flickers at 1 Hz; a `fleet.call` activity flashes the gate once |  |
| T-014 | `CITY-VOYAGE-R004.2` | Unit | Four `a2a_handoff` events, one same-tenant. | `tests/engine/voyage/routes.test.ts::jump_follows_a2a_handoff_states`: a cross-tenant `sent` charges 3 s; `completed` arrives at the peer planet; `rejected` returns the ship with the code; a same-tenant event draws no jump |  |
| T-015 | `CITY-VOYAGE-R004.3` | Unit | Queries citing 1, 3 and 12 sources, one with an excluded source. | `tests/engine/voyage/routes.test.ts::wormhole_mouths_follow_cited_sources`: 3 cited sources give 3 mouths; 12 give 8 and a `+4` mark; one excluded source gives one sealed mouth with its code; a single-source query opens none |  |
| T-016 | `CITY-VOYAGE-R005` | Unit | The fixture named by the test. | `tests/engine/voyage/docking.test.ts::docking_rollup`: the rollup holds when every child row holds. |  |
| T-017 | `CITY-VOYAGE-R005.1` | Unit | One `admitted` event with a subject and one without. | `tests/engine/voyage/docking.test.ts::admitted_ship_docks_two_seconds`: an `admitted` event docks the ship for 2 s then starts `Departing`; an event with no subject creates no ship |  |
| T-018 | `CITY-VOYAGE-R005.2` | Unit | Two `refused` events, one with an unknown code. | `tests/engine/voyage/docking.test.ts::refused_ship_turns_away_with_code`: a `refused` event with `SCOPE_REQUIRED` shows that exact text for 5 s and ends in `TurnedAway`; code `ZZ_UNKNOWN` is shown unchanged |  |
| T-019 | `CITY-VOYAGE-R005.3` | Unit | Eight `rate_limited` events and one later `admitted`. | `tests/engine/voyage/docking.test.ts::rate_limited_ships_queue_and_time_out`: 8 queued ships show 6 slots and `+2`; an `admitted` event frees one slot; 60 s without it ends in `TurnedAway` with the code |  |
| T-020 | `CITY-VOYAGE-R006` | Unit | The fixture named by the test. | `tests/engine/voyage/flight.test.ts::flight_rollup`: the rollup holds when every child row holds. |  |
| T-021 | `CITY-VOYAGE-R006.1` | Unit | A stub source returning a preview, a confirm, an expiry and a consumed plan. | `tests/engine/voyage/flight.test.ts::plan_waits_on_pad_then_launches_or_scrubs`: a preview creates one `Planned` ship; confirm launches it; an expired plan gives `Aborted` with `PLAN_EXPIRED`; a second confirm gives `PLAN_CONSUMED` |  |
| T-022 | `CITY-VOYAGE-R006.2` | Unit | One ship key derived 100 times and durations 500 ms, 90 s and none. | `tests/engine/voyage/flight.test.ts::arc_and_duration_are_deterministic`: one ship key gives one arc across 100 derivations; 500 ms gives 2 s, 90 s gives 60 s, none gives 8 s; three queued runs park three ships with the count 3 |  |
| T-023 | `CITY-VOYAGE-R006.3` | Unit | Execution graphs of width 1, 4 and 9. | `tests/engine/voyage/flight.test.ts::fanout_width_sets_escorts`: width 1 gives no escort; width 4 gives 3; width 9 gives 5 and `+3` |  |
| T-024 | `CITY-VOYAGE-R006.4` | Unit | One sandbox pair and three schedule fixtures. | `tests/engine/voyage/flight.test.ts::rover_and_drone_follow_sandbox_and_schedules`: `started` adds a rover and `finished` removes it; intervals 5, 60 and 900 s give laps of 20, 60 and 120 s |  |
| T-025 | `CITY-VOYAGE-R007` | Unit | The fixture named by the test. | `tests/engine/voyage/budget.test.ts::budget_rollup`: the rollup holds when every child row holds. |  |
| T-026 | `CITY-VOYAGE-R007.1` | Unit | 1000 synthetic ships and one ship with no fuel read. | `tests/engine/voyage/budget.test.ts::cap_merges_convoys_and_inspector_has_no_invention`: 1000 ships of 4 class and route pairs render at most 400 markers and the simulated count stays 1000; the inspector of a ship with no fuel read shows `unavailable` |  |

## Negative and boundary cases

- An empty event stream draws zero ships; no ambient or decorative ship ever exists.
- A work kind with no class entry is an unclassed shuttle and one feed line, never an invented class.
- An unknown refusal code is shown verbatim.
- A run with no declared budget shows no fuel gauge and the label `no budget`.
- No ship is destroyed; empty fuel and failure show coasting and amber marks only.
- No engine branch names a connector; a gate key is data read from the catalog.

## Quality and release proof

`pnpm test -- tests/engine/voyage` runs every row. `tests/engine/voyage/determinism.test.ts::no_ships_without_events_and_replay_is_equal` scans the voyage tree.
