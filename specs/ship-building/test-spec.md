# CITY-SHIPBUILD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-SHIPBUILD-R001` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-SHIPBUILD-R001.1` | Unit | A seeded fixture for engine component family. | `tests/engine/shipbuild/catalog.test.ts::engine_family_stats`: the `engine` base entry has `thrustN` 1000 and `massKg` 120 and at least 3 entries exist; the preview model resolves in the kit catalog. |  |
| T-003 | `CITY-SHIPBUILD-R001.2` | Unit | A seeded fixture for hull component family. | `tests/engine/shipbuild/catalog.test.ts::hull_family_stats`: the `hull` base entry has `structure` 500 per segment and `interiorM3` 12 and at least 3 entries exist; the preview model resolves in the kit catalog. |  |
| T-004 | `CITY-SHIPBUILD-R001.3` | Unit | A seeded fixture for cockpit component family. | `tests/engine/shipbuild/catalog.test.ts::cockpit_family_stats`: the `cockpit` base entry has `crew` 1 and `massKg` 80 and at least 3 entries exist; the preview model resolves in the kit catalog. |  |
| T-005 | `CITY-SHIPBUILD-R001.4` | Unit | A seeded fixture for weapons pod component family. | `tests/engine/shipbuild/catalog.test.ts::weapons_family_stats`: the `weapons` base entry has `damage` 20 and `rate` 2 and at least 3 entries exist; the preview model resolves in the kit catalog. |  |
| T-006 | `CITY-SHIPBUILD-R001.5` | Unit | A seeded fixture for cargo bay component family. | `tests/engine/shipbuild/catalog.test.ts::cargo_family_stats`: the `cargo` base entry has `cargoSlots` 10 and at least 3 entries exist; the preview model resolves in the kit catalog. |  |
| T-007 | `CITY-SHIPBUILD-R001.6` | Unit | A seeded fixture for life support component family. | `tests/engine/shipbuild/catalog.test.ts::lifeSupport_family_stats`: the `lifeSupport` base entry has `crewSupported` 2 and at least 3 entries exist; the preview model resolves in the kit catalog. |  |
| T-008 | `CITY-SHIPBUILD-R001.7` | Unit | A seeded fixture for shield generator component family. | `tests/engine/shipbuild/catalog.test.ts::shield_family_stats`: the `shield` base entry has `shieldUnits` 200 and at least 3 entries exist; the preview model resolves in the kit catalog. |  |
| T-009 | `CITY-SHIPBUILD-R001.8` | Unit | A seeded fixture for solar array component family. | `tests/engine/shipbuild/catalog.test.ts::solar_family_stats`: the `solar` base entry has `powerKw` 2 and at least 3 entries exist; the preview model resolves in the kit catalog. |  |
| T-010 | `CITY-SHIPBUILD-R001.9` | Unit | A seeded fixture for sensor component family. | `tests/engine/shipbuild/catalog.test.ts::sensor_family_stats`: the `sensor` base entry has `sensorKm` 50 and at least 3 entries exist; the preview model resolves in the kit catalog. |  |
| T-011 | `CITY-SHIPBUILD-R002` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-012 | `CITY-SHIPBUILD-R002.1` | Unit | A seeded fixture for sockets decide where parts attach. | `tests/engine/shipbuild/assembly.test.ts::attach_only_at_sockets`: an engine on `rear` attaches; the same engine on `front` returns `NO_SOCKET`. |  |
| T-013 | `CITY-SHIPBUILD-R002.2` | Unit | A seeded fixture for thrust and mass add up. | `tests/engine/shipbuild/assembly.test.ts::totals_sum`: 3 engines of 1000 N and a 1000 kg total give 3000 N thrust; removing one engine gives 2000 N. |  |
| T-014 | `CITY-SHIPBUILD-R002.3` | Unit | A seeded fixture for structural integrity and compatibility. | `tests/engine/shipbuild/assembly.test.ts::integrity_and_mismatch`: a large engine on a small hull returns `COMPONENT_MISMATCH`; thrust over the hull limit marks the ship over-thrusted. |  |
| T-015 | `CITY-SHIPBUILD-R002.4` | Unit | A seeded fixture for launch readiness. | `tests/engine/shipbuild/assembly.test.ts::launch_readiness_codes`: a ship with no cockpit returns `NO_COCKPIT`; thrust-to-weight 1.0 returns `INSUFFICIENT_THRUST`. |  |
| T-016 | `CITY-SHIPBUILD-R003` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-017 | `CITY-SHIPBUILD-R003.1` | Unit | A seeded fixture for scout class. | `tests/engine/shipbuild/scaleClass.test.ts::scout_limits`: a 10 m ship with 2 engines classifies as scout; a 4th engine breaks the limit. |  |
| T-018 | `CITY-SHIPBUILD-R003.2` | Unit | A seeded fixture for corvette class. | `tests/engine/shipbuild/scaleClass.test.ts::corvette_limits`: a 75 m ship with 4 engines and 3 pods classifies as corvette. |  |
| T-019 | `CITY-SHIPBUILD-R003.3` | Unit | A seeded fixture for frigate class. | `tests/engine/shipbuild/scaleClass.test.ts::frigate_limits`: a 300 m ship with 6 engines classifies as frigate. |  |
| T-020 | `CITY-SHIPBUILD-R003.4` | Unit | A seeded fixture for mothership class. | `tests/engine/shipbuild/scaleClass.test.ts::mothership_limits`: a 2000 m ship with 12 engines classifies as mothership. |  |
| T-021 | `CITY-SHIPBUILD-R004` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-022 | `CITY-SHIPBUILD-R004.1` | Unit | A seeded fixture for paint. | `tests/engine/shipbuild/cosmetics.test.ts::paint_palette`: the palette has at least 20 entries and the hull colour equals the pick. |  |
| T-023 | `CITY-SHIPBUILD-R004.2` | Unit | A seeded fixture for markings. | `tests/engine/shipbuild/cosmetics.test.ts::markings_decals`: a stripe and an insignia show on the hull and the decal atlas is one draw call. |  |
| T-024 | `CITY-SHIPBUILD-R004.3` | Unit | A seeded fixture for antennas and sensors. | `tests/engine/shipbuild/cosmetics.test.ts::antennas_raise_sensor`: two antennas raise scan strength by 1 and a third adds nothing until the fourth. |  |
| T-025 | `CITY-SHIPBUILD-R004.4` | Unit | A seeded fixture for attached parts rotate with the ship. | `tests/engine/shipbuild/cosmetics.test.ts::parts_stay_attached`: after a 360 degree rotation every part local transform equals its start value. |  |
| T-026 | `CITY-SHIPBUILD-R005` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-027 | `CITY-SHIPBUILD-R005.1` | Unit | A seeded fixture for acceleration is thrust over mass. | `tests/engine/shipbuild/shipPhysics.test.ts::acceleration_law`: 3000 N over 1000 kg gives 3.0 m/s2 at full throttle; the ramp is monotone over 0.3 s. |  |
| T-028 | `CITY-SHIPBUILD-R005.2` | Unit | A seeded fixture for fuel use by distance. | `tests/engine/shipbuild/shipPhysics.test.ts::fuel_per_ten_km`: 500 units after 1000 km hold 400. |  |
| T-029 | `CITY-SHIPBUILD-R005.3` | Unit | A seeded fixture for shields absorb damage. | `tests/engine/shipbuild/shipPhysics.test.ts::shield_then_hull`: 200 shield minus 50 damage leaves 150; 250 damage leaves 0 shield and 50 hull loss. |  |
| T-030 | `CITY-SHIPBUILD-R005.4` | Unit | A seeded fixture for cargo load changes handling. | `tests/engine/shipbuild/shipPhysics.test.ts::loaded_turning_radius`: a full ship has 1.2 times the empty radius within 1%. |  |
| T-031 | `CITY-SHIPBUILD-R006` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-032 | `CITY-SHIPBUILD-R006.1` | Unit | A seeded fixture for save a build. | `tests/engine/shipbuild/builds.test.ts::save_record`: a saved build round-trips through JSON to an equal record. |  |
| T-033 | `CITY-SHIPBUILD-R006.2` | Unit | A seeded fixture for load a build. | `tests/engine/shipbuild/builds.test.ts::load_rebuilds_ship`: the loaded ship has equal totals and cosmetics to the saved ship. |  |
| T-034 | `CITY-SHIPBUILD-R006.3` | Unit | A seeded fixture for browse builds. | `tests/engine/shipbuild/builds.test.ts::browse_lists_all`: 5 builds list with name, class and a thumbnail each. |  |
| T-035 | `CITY-SHIPBUILD-R006.4` | Unit | A seeded fixture for edit a build. | `tests/engine/shipbuild/builds.test.ts::edit_opens_populated`: edit mode has the same part list as the saved build. |  |
| T-036 | `CITY-SHIPBUILD-R007` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-037 | `CITY-SHIPBUILD-R007.1` | Unit | A seeded fixture for rooms and corridors follow the hull. | `tests/engine/shipbuild/interior.test.ts::room_graph_follows_hull`: a corvette has a corridor from cockpit to living quarter and to medical bay and the engine room at the rear. |  |
| T-038 | `CITY-SHIPBUILD-R007.2` | Unit | A seeded fixture for rooms render in detail. | `tests/engine/shipbuild/interior.test.ts::room_has_required_pieces`: every room has walls, floor, ceiling, one light and one object. |  |
| T-039 | `CITY-SHIPBUILD-R007.3` | Unit | A seeded fixture for walking is continuous. | `tests/engine/shipbuild/interior.test.ts::walk_without_load`: a path exists between every room pair and no load event fires. |  |
| T-040 | `CITY-SHIPBUILD-R007.4` | Unit | A seeded fixture for walk time grows with ship size. | `tests/engine/shipbuild/interior.test.ts::mothership_walk_time`: the fixture path is 42 to 84 m, crosses 3 to 5 rooms and takes 30 to 60 s. |  |
| T-041 | `CITY-SHIPBUILD-R008` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-042 | `CITY-SHIPBUILD-R008.1` | Unit | A seeded fixture for triangle budget. | `tests/engine/shipbuild/shipRender.test.ts::triangle_budgets`: scout LOD0 is at most 5000 triangles; mothership LOD0 at most 50000. |  |
| T-043 | `CITY-SHIPBUILD-R008.2` | Unit | A seeded fixture for shader complexity. | `tests/engine/shipbuild/shipRender.test.ts::material_reads`: each material reads at most 4 textures and the mobile tier reads 3. |  |
| T-044 | `CITY-SHIPBUILD-R008.3` | Unit | A seeded fixture for draw calls. | `tests/engine/shipbuild/shipRender.test.ts::draw_call_cap`: a 20-part ship draws in at most 12 calls. |  |
| T-045 | `CITY-SHIPBUILD-R009` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-046 | `CITY-SHIPBUILD-R009.1` | Unit | A seeded fixture for skiff preset. | `tests/engine/shipbuild/presets.test.ts::skiff_preset_in_range`: the assembled `skiff` has mass, cargo and crew inside the stated ranges, cruise 5 km/s and 100 fuel units. |  |
| T-047 | `CITY-SHIPBUILD-R009.2` | Unit | A seeded fixture for courier preset. | `tests/engine/shipbuild/presets.test.ts::courier_preset_in_range`: the assembled `courier` has mass, cargo and crew inside the stated ranges, cruise 15 km/s and 400 fuel units. |  |
| T-048 | `CITY-SHIPBUILD-R009.3` | Unit | A seeded fixture for freighter preset. | `tests/engine/shipbuild/presets.test.ts::freighter_preset_in_range`: the assembled `freighter` has mass, cargo and crew inside the stated ranges, cruise 15 km/s and 1500 fuel units. |  |
| T-049 | `CITY-SHIPBUILD-R009.4` | Unit | A seeded fixture for crusher preset. | `tests/engine/shipbuild/presets.test.ts::crusher_preset_in_range`: the assembled `crusher` has mass, cargo and crew inside the stated ranges, cruise 5 km/s and 3000 fuel units. |  |
| T-050 | `CITY-SHIPBUILD-R009.5` | Unit | A seeded fixture for warship preset. | `tests/engine/shipbuild/presets.test.ts::warship_preset_in_range`: the assembled `warship` has mass, cargo and crew inside the stated ranges, cruise 40 km/s and 2500 fuel units. |  |
| T-051 | `CITY-SHIPBUILD-R009.6` | Unit | A seeded fixture for colony ship preset. | `tests/engine/shipbuild/presets.test.ts::colonyShip_preset_in_range`: the assembled `colonyShip` has mass, cargo and crew inside the stated ranges, cruise 15 km/s and 6000 fuel units. |  |
| T-052 | `CITY-SHIPBUILD-R009.7` | Unit | A seeded fixture for capital ship preset. | `tests/engine/shipbuild/presets.test.ts::capitalShip_preset_in_range`: the assembled `capitalShip` has mass, cargo and crew inside the stated ranges, cruise 40 km/s and 12000 fuel units. |  |
| T-053 | `CITY-SHIPBUILD-R009.8` | Unit | A seeded fixture for ship stats record and registry. | `tests/engine/shipbuild/shipStats.test.ts::stats_record_and_registry`: every field is present; a ship with an occupant cannot be scrapped; a basic engine gives `maxWarp` 50. |  |
| T-054 | `CITY-SHIPBUILD-R010` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-055 | `CITY-SHIPBUILD-R010.1` | Unit | A seeded fixture for approach and velocity matching. | `tests/engine/shipbuild/docking.test.ts::capture_window`: 0.4 m/s at 0.2 m and 2 degrees captures; 0.6 m/s bounces with `DOCK_TOO_FAST`. |  |
| T-056 | `CITY-SHIPBUILD-R010.2` | Unit | A seeded fixture for docking is an explicit machine. | `tests/engine/shipbuild/docking.test.ts::every_edge_and_illegal_pairs`: the 7 legal edges hold; others raise; a docked ship has the station as parent frame. |  |
| T-057 | `CITY-SHIPBUILD-R010.3` | Unit | A seeded fixture for undocking and clearance. | `tests/engine/shipbuild/docking.test.ts::undock_clearance`: after undocking the ship reaches 50 m in about 167 s of drift. |  |
| T-058 | `CITY-SHIPBUILD-R011` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-059 | `CITY-SHIPBUILD-R011.1` | Unit | A seeded fixture for a drone is a small unmanned ship. | `tests/engine/shipbuild/drones.test.ts::machine_edges`: legal edges hold and others raise `IllegalDroneTransition`. |  |
| T-060 | `CITY-SHIPBUILD-R011.2` | Unit | A seeded fixture for drone roles. | `tests/engine/shipbuild/drones.test.ts::role_rates`: mining yields 2 kg/s, construction 1 point/s and combat 20 damage per shot. |  |
| T-061 | `CITY-SHIPBUILD-R011.3` | Unit | A seeded fixture for drone caps. | `tests/engine/shipbuild/drones.test.ts::drone_caps`: the 9th drone on one ship and the 65th in the world are refused. |  |
| T-062 | `CITY-SHIPBUILD-R012` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-063 | `CITY-SHIPBUILD-R012.1` | Unit | A seeded fixture for suit life support. | `tests/engine/shipbuild/eva.test.ts::suit_oxygen_and_warning`: 480 minutes of use empties the tank; the warning fires at 96 units. |  |
| T-064 | `CITY-SHIPBUILD-R012.2` | Unit | A seeded fixture for jetpack mobility in zero gravity. | `tests/engine/shipbuild/eva.test.ts::jetpack_axes_and_budget`: a 4 s burn reaches 8 m/s and spends 1.6 units; a 61st unit is not available. |  |
| T-065 | `CITY-SHIPBUILD-R012.3` | Unit | A seeded fixture for airlock cycle. | `tests/engine/shipbuild/eva.test.ts::airlock_interlock`: the doors never open together and a cycle takes 6 s. |  |
| T-066 | `CITY-SHIPBUILD-R013` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-067 | `CITY-SHIPBUILD-R013.1` | Unit | A seeded fixture for a rover is assembled from parts. | `tests/engine/shipbuild/rover.test.ts::rover_is_assembled`: a chassis with 4 wheels and a mining arm gives a stats record with `maxWarp` 0. |  |
| T-068 | `CITY-SHIPBUILD-R013.2` | Unit | A seeded fixture for rover mobility follows the planet. | `tests/engine/shipbuild/rover.test.ts::slope_and_gravity_limits`: top speed is 12 m/s on flat ground and 0 above 35 degrees. |  |
| T-069 | `CITY-SHIPBUILD-R013.3` | Unit | A seeded fixture for rover mining equipment. | `tests/engine/shipbuild/rover.test.ts::arm_yield_and_range`: a deposit at 2 m yields 1 kg/s; at 4 m nothing. |  |
| T-070 | `CITY-SHIPBUILD-R013.4` | Unit | A seeded fixture for habitat module. | `tests/engine/shipbuild/rover.test.ts::habitat_capacity`: the module seats 2, holds 8 cubic metres and lasts 48 hours. |  |
| T-071 | `CITY-SHIPBUILD-R014` | Browser | The fixture named by the test. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the rollup holds when every child row holds. |  |
| T-072 | `CITY-SHIPBUILD-R014.1` | Unit | A seeded fixture for wiring: the shipyard feeds the simulation and travel. | `tests/engine/shipbuild/wiring.test.ts::step_runs_ship_machines`: one step moves a ship, advances a docking, a drone and a suit, and the registry returns equal stats. |  |
| T-073 | `CITY-SHIPBUILD-R014.2` | Browser | A seeded fixture for hot-path proof: build, walk, dock and fly. | `e2e/shipyard.browser.ts::build_walk_dock_and_fly`: the corvette assembles, the walk crosses at least 3 rooms with no load, the dock passes through HardDock and the frame time stays under 33 ms. |  |

## Negative and boundary cases

- A part on the wrong socket returns `NO_SOCKET`; a too-large part returns `COMPONENT_MISMATCH`.
- A ship with no cockpit returns `NO_COCKPIT`; thrust-to-weight under 1.2 returns `INSUFFICIENT_THRUST`.
- A docking approach faster than 0.5 m/s returns `DOCK_TOO_FAST`.
- A dock, drone or airlock event off its edges raises the machine's illegal-transition error.
- A ship with an occupant cannot be scrapped (`SHIP_OCCUPIED`).

## Quality and release proof

`pnpm test -- tests/engine/shipbuild` covers every row and `pnpm run test:e2e -- shipyard` runs the served proof on a mobile profile.
