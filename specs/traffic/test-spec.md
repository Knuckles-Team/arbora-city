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

## Negative and boundary cases

- A vehicle whose displacement in one tick exceeds its speed limit times the tick plus 0.01 m fails the movement invariant test.
- A spawn outside a `vehicle_spawn` socket, a depot or a city-edge sink fails the spawn test.
- A junction whose arms do not share vertices with the junction surface fails the watertight test.
- Two grade-separated roads closer than 5.5 m vertically fail the clearance test.
- A trip planner query between two points with no path returns `NO_ROUTE`, never a straight-line move.

## Quality and release proof

`pnpm test -- tests/engine/traffic` covers every row. The 10-minute soak of `CITY-PERF-R008` runs with traffic at its cap and must hold the budgets.

