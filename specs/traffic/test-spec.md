# CITY-TRAFFIC — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-TRAFFIC-R001` | Unit | The class table. | `tests/engine/traffic/roadClass.test.ts::every_class_has_lanes_limit_and_tiles`: 12 classes; each has lanes, width, limit and tile families that exist in the kit catalog. |  |
| T-002 | `CITY-TRAFFIC-R002` | Unit | A 100-edge network with seeded rates and one pinned edge. | `tests/engine/traffic/assign.test.ts::classes_follow_rates_and_pins_hold`: 5 edges are `freeway`; the toll edge is `tollway`; the pinned edge keeps its class. |  |
| T-003 | `CITY-TRAFFIC-R003` | Unit | Junctions of `two_lane` with `six_lane`, `asymmetric` with `four_lane`, and a 5-arm junction. | `tests/engine/traffic/junctions.test.ts::mixed_class_junctions_are_watertight_with_tapers`: no boundary edge between any arm and its junction; each lane-count change has a 30 m taper. |  |
| T-004 | `CITY-TRAFFIC-R004` | Unit | A freeway crossing a two-lane road, two freeways crossing in open and in tight space, a road over a river. | `tests/engine/traffic/interchanges.test.ts::crossings_are_grade_separated_with_clearance`: an overpass with 5.5 m clearance; a cloverleaf in open space and a stack in tight space; a bridge over the river. |  |
| T-005 | `CITY-TRAFFIC-R005` | Unit | Three junction fixtures and a queue of 10 and 2 vehicles on two approaches. | `tests/engine/traffic/control.test.ts::control_kind_and_light_split`: stop, yield and lights as stated; the longer queue receives the longer green and no green is under 7 s. |  |
| T-006 | `CITY-TRAFFIC-R006` | Unit | A 4-junction grid with 200 vehicles for 300 s of simulated time. | `tests/engine/traffic/flow.test.ts::lanes_lights_and_congestion_without_jumps`: no tick displacement exceeds speed times tick plus 0.01 m; no red light is run; congestion rises above 0.8 at the busiest segment. |  |
| T-007 | `CITY-TRAFFIC-R007` | Unit | A network with a walk-only path of 1200 s and a bus path of 600 s including one transfer. | `tests/engine/traffic/transit.test.ts::fastest_multimodal_trip_or_no_route`: the planner returns the bus trip with its transfer; a disconnected island returns `NO_ROUTE`. |  |
| T-008 | `CITY-TRAFFIC-R008` | Unit | The fixture named by the test. | `e2e/crowd.browser.ts::citizens_commute_and_avoid_each_other`: the rollup holds when every child row holds. |  |
| T-009 | `CITY-TRAFFIC-R008.1` | Unit | Two neighbouring chunks at seed 42 with 6 buildings, 10 props and 2 doors; two builds of one chunk. | `tests/engine/traffic/navmesh.test.ts::walkable_minus_obstacles_with_portals`: no polygon lies within 0.3 m of a building box; a path crosses the shared edge of two neighbouring tiles; each door has one off-mesh connection whose user id is the door id; two builds of one chunk give one `sha256`. |  |
| T-010 | `CITY-TRAFFIC-R008.2` | Unit | A 3-chunk layout with an islet linked by two `shore.pier` sockets. | `tests/engine/traffic/hierRoute.test.ts::top_level_then_refine_with_ferries`: a 3-chunk walk crosses 2 portals; a route to an islet uses a ferry leg; every refined point lies on a navmesh polygon; a cost hook leaves the polygon areas as they were after the query; a walled-off goal refuses `NO_ROUTE`. |  |
| T-011 | `CITY-TRAFFIC-R008.3` | Unit | Two crossing streams of 50 agents; 2001 agents on `laptop` and 501 on `phone`; two runs at one seed. | `tests/engine/traffic/crowd.test.ts::two_streams_cross_without_overlap`: two streams of 50 agents cross with no pair closer than 0.6 m; two runs give equal positions; agent 2001 on `laptop` moves without avoidance; agent 501 on `phone` moves without avoidance. |  |
| T-012 | `CITY-TRAFFIC-R008.4` | Unit | Drive each of the 25 state and event pairs; a run start and last-step event for one bound agent; 100 scenery citizens at seed 42. | `tests/engine/traffic/schedule.test.ts::every_edge_and_live_events_drive_agents`: 6 edges hold and 19 pairs raise; a run start sends its agent's citizen to the first building; a bound citizen never enters `Leisure`. |  |
| T-013 | `CITY-TRAFFIC-R008.5` | Unit | One citizen at `Home` and one `Depart` event. | `tests/engine/traffic/wiring.test.ts::schedule_to_trip_to_crowd`: one `Depart` produces one trip whose walking legs move through `stepCrowd`. |  |
| T-014 | `CITY-TRAFFIC-R008.6` | Browser | The demo at seed 42; one game morning at speed 4; samples at one controlled crossing. | `e2e/crowd.browser.ts::citizens_commute_and_avoid_each_other`: at least 80% of citizens reach `Working`; no two crowd agents overlap at the crossing. |  |
| T-015 | `CITY-TRAFFIC-R003.1` | Unit | A fixture graph with a mixed-width 4-arm node and a 3-arm node with one curved arm. | `tests/engine/traffic/roadMesh.test.ts::junction_ring_shares_every_arm_end_edge_and_no_layer_overlaps`: every arm end-edge vertex is in the junction ring; insets are metres of arc length within 0.01 m; no same-layer overlap above 0.0001 m². |  |
| T-016 | `CITY-TRAFFIC-R009` | Unit | The fixture named by the test, seeded at 42. | `tests/game/city/traffic.test.ts::Traffic generation should generate traffic`: the generator returns the requested number of vehicles up to the cap. |  |
| T-017 | `CITY-TRAFFIC-R010` | Unit | The fixture named by the test, seeded at 42. (planned) | `tests/game/city/traffic.test.ts::Rerouting should reroute traffic from congested area` (planned): vehicles on a congested edge take a path that avoids it; none reroutes twice within 30 s. |  |
| T-018 | `CITY-TRAFFIC-R008.7` | Unit | The frozen configuration and one changed fixture value. | `tests/engine/traffic/navConfig.test.ts::frozen_numbers_and_recipe_bump` (planned, unit): the numbers equal the row; a changed value bumps the recipe version and invalidates cached tiles. |  |
| T-019 | `CITY-TRAFFIC-R008.8` | Unit | A Recast polygon-mesh failure message, and a configuration with `maxPolysPerTile` 8; a fresh chunk whose build throws. | `tests/engine/traffic/navmesh.test.ts::failed_tile_keeps_old_tile_and_routes_refuse` (planned, unit): `NAV_TILE_FAILED` with reason `polys`; the old tile stays; a route into the untiled chunk refuses `NO_ROUTE`. |  |

## Negative and boundary cases

- A vehicle whose displacement in one tick exceeds its speed limit times the tick plus 0.01 m fails the movement invariant test.
- A spawn outside a `vehicle_spawn` socket, a depot or a city-edge sink fails the spawn test.
- A junction whose arms do not share vertices with the junction surface fails the watertight test.
- Two grade-separated roads closer than 5.5 m vertically fail the clearance test.
- A trip planner query between two points with no path returns `NO_ROUTE`, never a straight-line move.

## Quality and release proof

`pnpm test -- tests/engine/traffic` covers every row. The 10-minute soak of `CITY-PERF-R008` runs with traffic at its cap and must hold the budgets.
