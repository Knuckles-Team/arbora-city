# CITY-WARP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-WARP-R001` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-WARP-R001.1` | Unit | A seeded fixture for warp 1x: static star field. | `tests/engine/warp/warpProfile.test.ts::warp_1_is_static`: streak length is 0 px and blue shift is 0. |  |
| T-003 | `CITY-WARP-R001.2` | Unit | A seeded fixture for warp 10x: short streaks. | `tests/engine/warp/warpProfile.test.ts::warp_10_short_streaks`: streak length is within 2 to 5 px and blue shift is 0.15 within 0.02. |  |
| T-004 | `CITY-WARP-R001.3` | Unit | A seeded fixture for warp 100x: long streaks and blue shift. | `tests/engine/warp/warpProfile.test.ts::warp_100_long_streaks`: streak length is within 50 to 200 px; blue shift ahead 0.6 and red shift behind -0.3 within 0.05. |  |
| T-005 | `CITY-WARP-R001.4` | Unit | A seeded fixture for warp 1000x: tunnel. | `tests/engine/warp/warpProfile.test.ts::warp_1000_tunnel`: the convergence point is one pixel region; the ripple amplitude is 2 px at 0.5 Hz. |  |
| T-006 | `CITY-WARP-R002` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-007 | `CITY-WARP-R002.1` | Unit | A seeded fixture for streaks follow the ship heading. | `tests/engine/warp/warpParams.test.ts::convergence_follows_heading`: after a 90 degree turn the point reaches within 2 degrees of the new heading in 100 ms. |  |
| T-008 | `CITY-WARP-R002.2` | Unit | A seeded fixture for streak length and blue shift scale with the factor. | `tests/engine/warp/warpParams.test.ts::streak_length_curve`: 10x gives 5 px, 100x gives 100 px, 1000x gives 500 px within 2%. |  |
| T-009 | `CITY-WARP-R002.3` | Unit | A seeded fixture for gravitational lensing near stars. | `tests/engine/warp/warpParams.test.ts::lens_stack_cap`: 6 stars in range produce 5 lens terms; a star at 1001 km produces none. |  |
| T-010 | `CITY-WARP-R002.4` | Unit | A seeded fixture for exit deceleration. | `tests/engine/warp/warpParams.test.ts::exit_over_two_seconds`: streak length reaches 0 at 2.0 s within 50 ms with no negative step. |  |
| T-011 | `CITY-WARP-R003` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-012 | `CITY-WARP-R003.1` | Unit | A seeded fixture for disabling stops the effects at once. | `tests/engine/warp/warpSettings.test.ts::disable_stops_next_frame`: after the toggle the next frame has no warp pass. |  |
| T-013 | `CITY-WARP-R003.2` | Unit | A seeded fixture for enabling resumes at full quality. | `tests/engine/warp/warpSettings.test.ts::enable_resumes_profile`: the pass returns with the current factor profile in one frame. |  |
| T-014 | `CITY-WARP-R003.3` | Unit | A seeded fixture for with effects off warp shows static dots. | `tests/engine/warp/warpSettings.test.ts::off_means_static_dots`: at 100x with the effects off streak length is 0 and journey time advances. |  |
| T-015 | `CITY-WARP-R003.4` | Unit | A seeded fixture for disabling saves 10 to 15 percent of gpu time. | `tests/engine/warp/warpSettings.test.ts::gpu_saving_measured`: the GPU timer fixture reports 10% to 15% less with the pass off. |  |
| T-016 | `CITY-WARP-R004` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-017 | `CITY-WARP-R004.1` | Unit | A seeded fixture for entering warp eases in over 3 seconds. | `tests/engine/warp/warpTransition.test.ts::enter_ramp_three_seconds`: the ramp reaches full at 3.0 s within 50 ms and is monotone. |  |
| T-018 | `CITY-WARP-R004.2` | Unit | A seeded fixture for leaving warp eases out over 3 seconds. | `tests/engine/warp/warpTransition.test.ts::exit_ramp_and_abort_reverse`: the ramp reaches zero at 3.0 s; an abort at 1.5 s reverses from the current value in the next frame. |  |
| T-019 | `CITY-WARP-R004.3` | Unit | A seeded fixture for exiting near a planet shows it without a pop. | `tests/engine/warp/warpTransition.test.ts::arrival_fades_planet_in`: the planet opacity rises monotonically over the ramp and the camera changes once. |  |
| T-020 | `CITY-WARP-R004.4` | Unit | A seeded fixture for leaving orbit makes the planet recede. | `tests/engine/warp/warpTransition.test.ts::departure_planet_recedes`: the planet angular size falls monotonically to under 1 degree over 3 s. |  |
| T-021 | `CITY-WARP-R005` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-022 | `CITY-WARP-R005.1` | Unit | A seeded fixture for silence is quiet ambient. | `tests/engine/warp/warpAudio.test.ts::rest_is_quiet`: gain of the engine voice is 0 and ambient is 0.1. |  |
| T-023 | `CITY-WARP-R005.2` | Unit | A seeded fixture for warp 100x roars and shifts. | `tests/engine/warp/warpAudio.test.ts::warp_100_mix`: roar gain is 0.7 and pitch shifts are +4 and -4 semitones. |  |
| T-024 | `CITY-WARP-R005.3` | Unit | A seeded fixture for acceleration ramps the roar up. | `tests/engine/warp/warpAudio.test.ts::roar_ramp_up`: volume reaches 0.7 at 3.0 s within 50 ms. |  |
| T-025 | `CITY-WARP-R005.4` | Unit | A seeded fixture for deceleration ramps the roar down. | `tests/engine/warp/warpAudio.test.ts::roar_ramp_down`: volume reaches ambient at 3.0 s within 50 ms. |  |
| T-026 | `CITY-WARP-R006` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-027 | `CITY-WARP-R006.1` | Unit | A seeded fixture for one full-screen pass. | `tests/engine/warp/warpMobile.test.ts::single_pass_texture_reads`: the compiled pass samples at most 6 textures and the frame has one warp pass. |  |
| T-028 | `CITY-WARP-R006.2` | Browser | A seeded fixture for mobile frame budget. | `e2e/warp.browser.ts::mobile_profile_frame_rate`: the 95th percentile frame time at 1000x stays under 18 ms on the mobile profile. |  |
| T-029 | `CITY-WARP-R007` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-030 | `CITY-WARP-R007.1` | Unit | A seeded fixture for one link model for every way between stars. | `tests/engine/warp/ftl.test.ts::links_by_kind`: a system with 4 neighbour links and one gate lists 5 links with the stated kinds. |  |
| T-031 | `CITY-WARP-R007.2` | Unit | A seeded fixture for travel time follows distance and factor. | `tests/engine/warp/ftl.test.ts::travel_days`: 5 ly at warp 100 takes 18.26 days; warp 1000 takes 1.83 days. |  |
| T-032 | `CITY-WARP-R007.3` | Unit | A seeded fixture for drive fuel cost. | `tests/engine/warp/ftl.test.ts::fuel_cost_formula`: the fixture costs 100 units; asking above `maxWarp` is refused with `WARP_ABOVE_CAP`. |  |
| T-033 | `CITY-WARP-R007.4` | Unit | A seeded fixture for the drive is an explicit machine. | `tests/engine/warp/ftlDrive.test.ts::every_edge_and_illegal_pairs`: the 6 legal edges hold and every other state and event pair raises. |  |
| T-034 | `CITY-WARP-R007.5` | Unit | A seeded fixture for navigation refuses unsafe or impossible jumps. | `tests/engine/warp/ftl.test.ts::refusal_codes`: each of the four situations returns its code; a valid plot returns a plan. |  |
| T-035 | `CITY-WARP-R008` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-036 | `CITY-WARP-R008.1` | Unit | A seeded fixture for fuel is consumed by distance. | `tests/engine/warp/fuel.test.ts::consumption_by_distance`: 100 km of cruise burns 10 units; a jump burns its quoted cost. |  |
| T-037 | `CITY-WARP-R008.2` | Unit | A seeded fixture for refuelling at a dock or station. | `tests/engine/warp/fuel.test.ts::refuel_rate_and_stops`: 50 units flow per second and the fill stops at capacity. |  |
| T-038 | `CITY-WARP-R008.3` | Unit | A seeded fixture for alternative fuels. | `tests/engine/warp/fuel.test.ts::fuel_kinds_and_mixing`: the energy multipliers are 1, 3, 8 and 40; refuelling a chemical tank with fusion fuel is refused. |  |
| T-039 | `CITY-WARP-R008.4` | Unit | A seeded fixture for an empty tank coasts the ship. | `tests/engine/warp/fuel.test.ts::empty_tank_coasts`: at zero fuel acceleration is 0 and velocity is unchanged; refuelling restores thrust in one tick. |  |
| T-040 | `CITY-WARP-R009` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-041 | `CITY-WARP-R009.1` | Unit | A seeded fixture for warp gates are fixed seeded pairs. | `tests/engine/warp/gates.test.ts::warp_gate_pairs`: the pair exists on both ends, density is 1 per 20 systems within 20%, and two runs give the same pairs. |  |
| T-042 | `CITY-WARP-R009.2` | Unit | A seeded fixture for using a warp gate. | `tests/engine/warp/gates.test.ts::gate_transit_time_and_toll`: transit takes 60 s, fuel is unchanged and the toll is 10 credits. |  |
| T-043 | `CITY-WARP-R009.3` | Unit | A seeded fixture for warp gates are visible landmarks. | `tests/engine/warp/gates.test.ts::gate_marker`: the marker carries glyph, label and light state. |  |
| T-044 | `CITY-WARP-R010` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-045 | `CITY-WARP-R010.1` | Unit | A seeded fixture for placing a jump gate. | `tests/engine/warp/jumpGates.test.ts::placement_and_pairing`: a gate 99,999 km from a body is refused; a valid pair at 8 ly forms one link. |  |
| T-046 | `CITY-WARP-R010.2` | Unit | A seeded fixture for a jump gate is an explicit machine. | `tests/engine/warp/jumpGates.test.ts::every_edge_and_illegal_pairs`: the 6 legal edges hold and others raise. |  |
| T-047 | `CITY-WARP-R010.3` | Unit | A seeded fixture for maintenance. | `tests/engine/warp/jumpGates.test.ts::wear_and_repair`: 20 days without energy reaches 0% and `Offline`; 10 days reaches `Degraded`. |  |
| T-048 | `CITY-WARP-R010.4` | Unit | A seeded fixture for gate capacity. | `tests/engine/warp/jumpGates.test.ts::capacity_queue`: 3 ships queue at 30 s spacing online and 60 s degraded. |  |
| T-049 | `CITY-WARP-R011` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-050 | `CITY-WARP-R011.1` | Unit | A seeded fixture for natural wormholes are seeded. | `tests/engine/warp/wormholes.test.ts::seeded_symmetric_pairs`: density is 1 per 200 systems within 25%; the far end links back; distance is 50 to 5000 ly. |  |
| T-051 | `CITY-WARP-R011.2` | Unit | A seeded fixture for wormholes are found by survey. | `tests/engine/warp/wormholes.test.ts::detection_needs_scan`: a strength-2 scan finds nothing; strength-3 within 5 AU finds the mouth. |  |
| T-052 | `CITY-WARP-R011.3` | Unit | A seeded fixture for a wormhole is stable or unstable. | `tests/engine/warp/wormholes.test.ts::stability_and_collapse`: an unstable fixture collapses by its limit; a stable one is open after 1000 transits. |  |
| T-053 | `CITY-WARP-R011.4` | Unit | A seeded fixture for transit through a wormhole. | `tests/engine/warp/wormholes.test.ts::transit_cost_and_risk`: transit takes 120 s and costs no fuel; damage occurs in 5% of 1000 seeded runs within 1.5 points. |  |
| T-054 | `CITY-WARP-R012` | Browser | The fixture named by the test. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the rollup holds when every child row holds. |  |
| T-055 | `CITY-WARP-R012.1` | Unit | A seeded fixture for wiring: the step runs the drive, the fuel and the effect state. | `tests/engine/warp/wiring.test.ts::step_drives_ftl_fuel_and_effects`: one step moves an engaged ship, burns its fuel and gives the render state a warp factor. |  |
| T-056 | `CITY-WARP-R012.2` | Browser | A seeded fixture for hot-path proof: spool, jump and arrive. | `e2e/warp.browser.ts::spool_jump_and_arrive`: the drive passes Idle, Spooling, Engaged, Dropping and Cooldown; fuel falls by the quoted cost; the arrival frame has streak length 0; with effects off no streak appears at any frame. |  |

## Negative and boundary cases

- A jump below the atmosphere top returns `WARP_IN_ATMOSPHERE`.
- A jump within 10 body radii returns `WARP_TOO_CLOSE`, glitches for 0.5 s and aborts.
- A jump with fuel under its cost returns `OUT_OF_FUEL`.
- A factor above the ship `maxWarp` returns `WARP_ABOVE_CAP`.
- A drive event not on one of the 6 edges raises `IllegalDriveTransition`.
- A fuel kind mismatch returns `FUEL_KIND_MISMATCH`.

## Quality and release proof

`pnpm test -- tests/engine/warp` covers every row and `pnpm run test:e2e -- warp` runs the served proof on a desktop and a mobile profile.
