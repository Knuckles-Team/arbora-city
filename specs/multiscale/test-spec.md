# CITY-MULTISCALE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-MULTISCALE-R001` | Browser | The fixture named by the test. | `e2e/travel.browser.ts::launch_fly_land_and_zoom_without_a_load`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-MULTISCALE-R001.1` | Unit | A seeded fixture for s0 galaxy frame. | `tests/engine/travel/frames.test.ts::galaxy_frame_range`: the S0 Galaxy frame reports its range, coordinate unit and rendering approach; a camera-relative offset keeps float32 error under 1e-3 of the step at the frame range edge. |  |
| T-003 | `CITY-MULTISCALE-R001.2` | Unit | A seeded fixture for s1 solar system frame. | `tests/engine/travel/frames.test.ts::system_frame_range`: the S1 Solar system frame reports its range, coordinate unit and rendering approach; a camera-relative offset keeps float32 error under 1e-3 of the step at the frame range edge. |  |
| T-004 | `CITY-MULTISCALE-R001.3` | Unit | A seeded fixture for s2 planet approach frame. | `tests/engine/travel/frames.test.ts::approach_frame_range`: the S2 Planet approach frame reports its range, coordinate unit and rendering approach; a camera-relative offset keeps float32 error under 1e-3 of the step at the frame range edge. |  |
| T-005 | `CITY-MULTISCALE-R001.4` | Unit | A seeded fixture for s3 planet surface frame. | `tests/engine/travel/frames.test.ts::surface_frame_range`: the S3 Planet surface frame reports its range, coordinate unit and rendering approach; a camera-relative offset keeps float32 error under 1e-3 of the step at the frame range edge. |  |
| T-006 | `CITY-MULTISCALE-R001.5` | Unit | A seeded fixture for s4 city and colony frame. | `tests/engine/travel/frames.test.ts::city_frame_range`: the S4 City and colony frame reports its range, coordinate unit and rendering approach; a camera-relative offset keeps float32 error under 1e-3 of the step at the frame range edge. |  |
| T-007 | `CITY-MULTISCALE-R001.6` | Unit | A seeded fixture for s5 building interior frame. | `tests/engine/travel/frames.test.ts::interior_frame_range`: the S5 Building interior frame reports its range, coordinate unit and rendering approach; a camera-relative offset keeps float32 error under 1e-3 of the step at the frame range edge. |  |
| T-008 | `CITY-MULTISCALE-R001.7` | Unit | A seeded fixture for s6 room detail frame. | `tests/engine/travel/frames.test.ts::room_frame_range`: the S6 Room detail frame reports its range, coordinate unit and rendering approach; a camera-relative offset keeps float32 error under 1e-3 of the step at the frame range edge. |  |
| T-009 | `CITY-MULTISCALE-R002` | Browser | The fixture named by the test. | `e2e/travel.browser.ts::launch_fly_land_and_zoom_without_a_load`: the rollup holds when every child row holds. |  |
| T-010 | `CITY-MULTISCALE-R002.1` | Unit | A seeded fixture for a ship is a moving frame. | `tests/engine/travel/shipFrame.test.ts::occupants_ride_the_frame`: a ship moving at 100 m/s for 10 s carries a standing occupant 1000 m with local position unchanged within 1 mm. |  |
| T-011 | `CITY-MULTISCALE-R002.2` | Unit | A seeded fixture for boarding hands the avatar to the ship frame. | `tests/engine/travel/shipFrame.test.ts::boarding_conserves_world_pose`: world position changes by under 1 cm and velocity by under 1 cm/s across boarding and leaving. |  |
| T-012 | `CITY-MULTISCALE-R002.3` | Unit | A seeded fixture for doors and hatches attach real frames. | `tests/engine/travel/shipFrame.test.ts::crossing_an_attachment_hands_off`: walking through a hatch moves the avatar to the ship frame; stepping back returns it. |  |
| T-013 | `CITY-MULTISCALE-R002.4` | Unit | A seeded fixture for ship class sets the travel envelope. | `tests/engine/travel/journey.test.ts::envelope_reads_ship_stats`: a ship with cruise 15 km/s and warp cap 50 has envelope cruise 15 km/s and warp 50. |  |
| T-014 | `CITY-MULTISCALE-R002.5` | Unit | A seeded fixture for ship state persists in its frame. | `tests/engine/travel/shipFrame.test.ts::ship_frame_round_trips`: save then load gives the same frame, parent ID and occupants. |  |
| T-015 | `CITY-MULTISCALE-R003` | Browser | The fixture named by the test. | `e2e/travel.browser.ts::launch_fly_land_and_zoom_without_a_load`: the rollup holds when every child row holds. |  |
| T-016 | `CITY-MULTISCALE-R003.1` | Unit | A seeded fixture for continuous space navigation. | `tests/engine/travel/journey.test.ts::travel_time_is_distance_over_speed`: Earth to Mars at a fixed 15 km/s gives `distance / 15` seconds within 1 tick. |  |
| T-017 | `CITY-MULTISCALE-R003.2` | Unit | A seeded fixture for time compression modes. | `tests/engine/travel/journey.test.ts::compression_scales_clock_not_physics`: at 100x a 100 s journey takes 1 s of play time; acceleration in m/s2 is unchanged. |  |
| T-018 | `CITY-MULTISCALE-R003.3` | Unit | A seeded fixture for journey management. | `tests/engine/travel/journey.test.ts::journey_machine_edges`: Start, Arrive and Abort follow the three edges; the other pairs raise. |  |
| T-019 | `CITY-MULTISCALE-R003.4` | Unit | A seeded fixture for routes between planets. | `tests/engine/travel/routes.test.ts::fastest_route_and_labels`: the planner prefers the direct leg unless a leg via another body is faster; a schematic distance is labelled. |  |
| T-020 | `CITY-MULTISCALE-R004` | Browser | The fixture named by the test. | `e2e/travel.browser.ts::launch_fly_land_and_zoom_without_a_load`: the rollup holds when every child row holds. |  |
| T-021 | `CITY-MULTISCALE-R004.1` | Unit | A seeded fixture for any scale to any scale. | `tests/engine/travel/frameTransition.test.ts::zoom_is_continuous`: 1000 zoom steps cross 6 boundaries with no step larger than the previous by a factor over 1.05 and no gap. |  |
| T-022 | `CITY-MULTISCALE-R004.2` | Unit | A seeded fixture for same-body zoom is camera navigation. | `tests/engine/travel/frameTransition.test.ts::same_body_zoom_is_not_a_handoff`: a globe-to-city zoom creates no frame handoff event. |  |
| T-023 | `CITY-MULTISCALE-R004.3` | Unit | A seeded fixture for geometry streams without a load. | `tests/engine/travel/frameTransition.test.ts::streaming_keeps_placeholder`: a delayed tile keeps the coarse tile visible; a newer request cancels an older one; the real height-field generator returns 100K vertices in under 200 ms under the `phone` profile. |  |
| T-024 | `CITY-MULTISCALE-R004.4` | Unit | A seeded fixture for procedural textures stay offline. | `tests/engine/travel/frameTransition.test.ts::texture_generation_budget`: 2K, 1K and 512 textures complete in under 150 ms in the worker fixture running the real texture recipe under the `phone` profile. |  |
| T-025 | `CITY-MULTISCALE-R005` | Browser | The fixture named by the test. | `e2e/travel.browser.ts::launch_fly_land_and_zoom_without_a_load`: the rollup holds when every child row holds. |  |
| T-026 | `CITY-MULTISCALE-R005.1` | Unit | A seeded fixture for galaxy map budget. | `tests/engine/travel/multiscaleRender.test.ts::galaxy_ten_thousand_stars`: the 10,000-star fixture stays within a 16.7 ms frame budget. |  |
| T-027 | `CITY-MULTISCALE-R005.2` | Unit | A seeded fixture for street level budget. | `tests/engine/travel/multiscaleRender.test.ts::street_ten_thousand_buildings`: the fixture stays within a 33 ms frame budget. |  |
| T-028 | `CITY-MULTISCALE-R005.3` | Unit | A seeded fixture for room close-up detail. | `tests/engine/travel/multiscaleRender.test.ts::room_objects_at_scale`: a chair measures 0.45 m seat height within 5% and the frame stays within 16.7 ms. |  |
| T-029 | `CITY-MULTISCALE-R006` | Browser | The fixture named by the test. | `e2e/travel.browser.ts::launch_fly_land_and_zoom_without_a_load`: the rollup holds when every child row holds. |  |
| T-030 | `CITY-MULTISCALE-R006.1` | Unit | A seeded fixture for gravity from 0.62 to 24.79 m/s2. | `tests/engine/travel/scalePhysics.test.ts::gravity_and_jump_table`: Pluto jump is 9.9 m and Jupiter 0.25 m within 5%; all jump heights are positive. |  |
| T-031 | `CITY-MULTISCALE-R006.2` | Unit | A seeded fixture for vehicle acceleration and terminal speed follow gravity and air. | `tests/engine/travel/scalePhysics.test.ts::terminal_velocity_fixtures`: the three fixtures match within 5%. |  |
| T-032 | `CITY-MULTISCALE-R006.3` | Unit | A seeded fixture for collision per scale. | `tests/engine/travel/scalePhysics.test.ts::collision_by_frame`: a ship below the atmosphere top collides with the sphere at the surface; a person in a corridor stops at the hull wall. |  |
| T-033 | `CITY-MULTISCALE-R007` | Browser | The fixture named by the test. | `e2e/travel.browser.ts::launch_fly_land_and_zoom_without_a_load`: the rollup holds when every child row holds. |  |
| T-034 | `CITY-MULTISCALE-R007.1` | Unit | A seeded fixture for ships are read through ship stats. | `tests/engine/travel/journey.test.ts::no_catalog_in_travel`: the travel module imports nothing from the component catalog. |  |
| T-035 | `CITY-MULTISCALE-R007.2` | Unit | A seeded fixture for scale class labels show in the atlas. | `tests/engine/travel/routes.test.ts::class_label_from_stats`: a 3 t skiff is labelled `skiff` and a 5000 t capital ship `capital ship`. |  |
| T-036 | `CITY-MULTISCALE-R007.3` | Unit | A seeded fixture for a ship build edit refreshes its travel envelope. | `tests/engine/travel/journey.test.ts::edit_refreshes_envelope_next_leg`: an edit during a journey leaves the current leg unchanged and changes the next leg. |  |
| T-037 | `CITY-MULTISCALE-R008` | Browser | The fixture named by the test. | `e2e/travel.browser.ts::launch_fly_land_and_zoom_without_a_load`: the rollup holds when every child row holds. |  |
| T-038 | `CITY-MULTISCALE-R008.1` | Unit | A seeded fixture for surface to orbit launch. | `tests/engine/travel/launch.test.ts::launch_delta_v_and_fuel`: an Earth fixture needs 9.4 km/s within 5% and a ship at thrust-to-weight 1.0 is refused with `INSUFFICIENT_THRUST`. |  |
| T-039 | `CITY-MULTISCALE-R008.2` | Unit | A seeded fixture for orbit insertion and circularisation. | `tests/engine/travel/orbit.test.ts::circularisation_burn`: a 200 x 400 km orbit around Earth needs 0.058 km/s within 5% to circularise at 400 km. |  |
| T-040 | `CITY-MULTISCALE-R008.3` | Unit | A seeded fixture for hohmann transfer. | `tests/engine/travel/orbit.test.ts::hohmann_burns_and_time`: a 1 AU to 1.524 AU transfer takes 258.9 days and 5.6 km/s total within 2%. |  |
| T-041 | `CITY-MULTISCALE-R008.4` | Unit | A seeded fixture for gravity assist. | `tests/engine/travel/orbit.test.ts::flyby_saves_delta_v`: a Jupiter flyby fixture saves at least 10% of the direct delta-v or the planner refuses it. |  |
| T-042 | `CITY-MULTISCALE-R008.5` | Unit | A seeded fixture for atmospheric entry. | `tests/engine/travel/landing.test.ts::heating_and_integrity`: a 7.8 km/s entry above the shield limit loses 5% integrity per second; 2 km/s loses none. |  |
| T-043 | `CITY-MULTISCALE-R008.6` | Unit | A seeded fixture for precision landing. | `tests/engine/travel/landing.test.ts::touchdown_limits_and_handoff`: a descent inside the limits lands within 50 m with the same ship ID; 5 m/s vertical speed damages the hull. |  |
| T-044 | `CITY-MULTISCALE-R009` | Browser | The fixture named by the test. | `e2e/travel.browser.ts::launch_fly_land_and_zoom_without_a_load`: the rollup holds when every child row holds. |  |
| T-045 | `CITY-MULTISCALE-R009.1` | Unit | A seeded fixture for wiring: the simulation step updates frames, journeys and ships. | `tests/engine/travel/wiring.test.ts::step_updates_frames_and_journeys`: one step advances the frame tree, one journey and one collision check. |  |
| T-046 | `CITY-MULTISCALE-R009.2` | Browser | A seeded fixture for hot-path proof: launch, fly, land and zoom without a load. | `e2e/travel.browser.ts::launch_fly_land_and_zoom_without_a_load`: ship, avatar and site IDs persist across every handoff; no load overlay appears; the 95th percentile frame time stays under 33 ms. |  |

## Negative and boundary cases

- A boarding that moves world position by 1 cm or more fails the conservation test.
- A launch below thrust-to-weight 1.2 returns `INSUFFICIENT_THRUST`.
- A landing above 3 m/s vertical speed damages the hull.
- A journey transition not in the three edges raises `IllegalJourneyTransition`.
- A time compression above the ship maximum clamps and never exceeds it.

## Quality and release proof

`pnpm test -- tests/engine/travel` covers every row and `pnpm run test:e2e -- travel` runs the served proof.
