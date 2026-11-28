# CITY-AVATAR — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-AVATAR-R001` | Unit | All 35 state and event pairs. | `tests/engine/avatar/mode.test.ts::every_edge_and_every_illegal_pair`: 10 edges reach their targets; the other 25 pairs raise `IllegalAvatarTransition`. |  |
| T-002 | `CITY-AVATAR-R002` | Unit | Sample the camera at 120 Hz through each transition; send a second request mid-tween. | `tests/engine/avatar/camera.test.ts::tweens_are_continuous_and_queue`: no frame-to-frame jump above the tween speed bound; the second request starts after the first ends. |  |
| T-003 | `CITY-AVATAR-R003` | Unit | Walk into a wall, sprint for 6 s, jump once. | `tests/engine/avatar/walk.test.ts::speeds_stamina_jump_and_collision`: the walker stops at the wall plus 0.3 m; sprint ends at 5 s; the jump peak is 1.2 m. |  |
| T-004 | `CITY-AVATAR-R004` | Unit | Drive each kind toward a medium it may not enter. | `tests/engine/avatar/vehicles.test.ts::every_kind_obeys_its_medium`: each kind stops at its medium boundary; planes below 20 m off a runway lose lift. |  |
| T-005 | `CITY-AVATAR-R005` | Unit | All 16 state and event pairs; one remediation ambulance. | `tests/engine/avatar/occupancy.test.ts::every_edge_and_data_vehicles_refuse_entry`: 4 edges hold; 12 pairs raise `IllegalOccupancyTransition`; the ambulance refuses entry. |  |
| T-006 | `CITY-AVATAR-R006` | Unit | Simulated keyboard, gamepad and touch input; a gamepad disconnect. | `tests/engine/avatar/input.test.ts::bindings_priority_and_disconnect`: the gamepad wins while connected; touch is ignored then; the disconnect falls back to keyboard with one notice. |  |
| T-007 | `CITY-AVATAR-R007` | Unit | Run each action and the matching input on two fresh runtimes. | `tests/engine/avatar/actions.test.ts::actions_match_input_paths`: both runtimes reach the same avatar snapshot. |  |
| T-008 | `CITY-AVATAR-R008` | Unit | Walk 60 s, enter a building, then exit. | `tests/engine/avatar/presence.test.ts::heartbeat_follows_mode_and_rate`: 12 heartbeats in 60 s; inside the building the position equals the entrance. |  |
| T-009 | `CITY-AVATAR-R009` | Unit | The fixture named by the test. | `e2e/physics.browser.ts::walk_drive_sail_fly_and_enter`: the rollup holds when every child row holds. |  |
| T-010 | `CITY-AVATAR-R009.1` | Unit | A layout fixture with 3 buildings, 2 road ribbons, 5 props and the seed 42 heightfield for 2 chunks. | `tests/engine/physics/world.test.ts::grid_query_raycast_and_chunk_rebuild`: a ray at a box returns its face normal; a ray down returns the terrain height within 0.01 m; a query returns only shapes in overlapping cells; unloading a chunk removes its shapes. |  |
| T-011 | `CITY-AVATAR-R009.2` | Unit | A wall at 45 degrees, steps of 0.3 m and 0.4 m, a 45 degree slope and a 0.15 m kerb. | `tests/engine/physics/capsule.test.ts::slide_step_slope_and_snap`: walking into a wall at 45 degrees slides along it; a 0.3 m step climbs and a 0.4 m step blocks; a 45 degree slope refuses; walking off a 0.15 m kerb stays grounded. |  |
| T-012 | `CITY-AVATAR-R009.3` | Unit | The car profile at rest for 2 s, then at top speed with full lock. | `tests/engine/physics/wheeled.test.ts::suspension_grip_and_steering`: a car at rest settles to its rest compression within 2 s; a hard turn at top speed slides past the grip cap; the steering angle is 8 degrees at top speed. |  |
| T-013 | `CITY-AVATAR-R009.4` | Unit | The fishing boat profile on still water, under a wave crest at the bow, and driven toward 0.5 m depth. | `tests/engine/physics/boat.test.ts::floats_pitches_and_grounds`: a boat at rest floats at its design draft within 0.05 m; a wave under the bow pitches it up; full thrust toward 0.5 m water stops at the 0.8 m line. |  |
| T-014 | `CITY-AVATAR-R009.5` | Unit | The small plane profile at take-off speed at 8 and 18 degrees; the helicopter with zero collective for 10 s. | `tests/engine/physics/flight.test.ts::lift_stall_and_hover_hold`: a plane at take-off speed and 8 degrees climbs; at 18 degrees it loses lift; a helicopter with zero collective holds altitude within 0.5 m for 10 s. |  |
| T-015 | `CITY-AVATAR-R009.6` | Unit | One door, one parked car and one mission stop; a scripted avatar path through each. | `tests/engine/physics/triggers.test.ts::door_seat_and_stop_triggers`: walking through a door box emits one enter and one exit; `interact` inside a seat sphere enters the vehicle; a stop sphere emits its target id. |  |
| T-016 | `CITY-AVATAR-R009.7` | Integration | A 600-tick recorded drive replayed through `replay`. | `tests/engine/physics/wiring.test.ts::substeps_and_replay`: one tick runs 3 substeps; a recorded drive replays to the same digest. |  |
| T-017 | `CITY-AVATAR-R009.8` | Browser | The demo at seed 42 with a scripted `applyInput` sequence. | `e2e/physics.browser.ts::walk_drive_sail_fly_and_enter`: each leg ends in the stated mode and place; the avatar never passes through a building box. |  |
| T-018 | `CITY-AVATAR-R010` | Unit | The fixture named by the test. | `e2e/camera.browser.ts::every_mode_frames_without_clipping`: the rollup holds when every child row holds. |  |
| T-019 | `CITY-AVATAR-R010.1` | Unit | Wheel, drag and pan input past each limit in `Overview`. | `tests/engine/avatar/cameras.test.ts::planning_limits`: zoom clamps at 40 and 2000 m; tilt clamps at 30 and 80 degrees; the target clamps to the coast. |  |
| T-020 | `CITY-AVATAR-R010.2` | Unit | A wall 2 m behind the avatar, then cleared. | `tests/engine/avatar/cameras.test.ts::street_pull_in`: a wall 2 m behind pulls the camera to 1.8 m; clearing it eases back to 4.5 m in 0.3 s. |  |
| T-021 | `CITY-AVATAR-R010.3` | Unit | One vehicle of each class; the `camera` input; `follow` on a data bus. | `tests/engine/avatar/cameras.test.ts::chase_arm_lengths_and_cockpit`: each class uses its arm length; `camera` toggles cockpit; `follow` attaches to a data bus. |  |
| T-022 | `CITY-AVATAR-R010.4` | Unit | Drive each of the 6 state and event pairs; a 4-pose path; one input mid-path; reduced motion on. | `tests/engine/avatar/cameras.test.ts::cinematic_edges_and_reduced_motion`: 3 edges hold and 3 pairs raise; any input stops playback; reduced motion refuses `Play`. |  |
| T-023 | `CITY-AVATAR-R010.5` | Unit | One avatar walked through each mode. | `tests/engine/avatar/cameras.test.ts::rig_selects_by_mode`: each mode selects its camera; a mode change tweens between them. |  |
| T-024 | `CITY-AVATAR-R010.6` | Browser | The demo at seed 42; the avatar placed beside a wall in each mode. | `e2e/camera.browser.ts::every_mode_frames_without_clipping`: no camera position is inside a building box in any captured frame. |  |
| T-025 | `CITY-AVATAR-R011` | Unit | The fixture named by the test. | `e2e/presence.browser.ts::two_people_see_each_other_move`: the rollup holds when every child row holds. |  |
| T-026 | `CITY-AVATAR-R011.1` | Unit | A presence fixture with the caller's own entity, one of each activity state, 80 people and one expired sample. | `tests/engine/avatar/remote.test.ts::own_entity_hidden_classes_cap_and_expiry`: the `self` entity draws nothing; `driving` draws a car; 80 people give 64 full and 16 dots; an expired sample hides. |  |
| T-027 | `CITY-AVATAR-R011.2` | Unit | A stub source under fake timers for 60 s. | `tests/engine/avatar/remote.test.ts::presence_polls_every_five_seconds`: 60 s gives 12 reads; each enters the input log. |  |
| T-028 | `CITY-AVATAR-R011.3` | Browser | Two embed pages on one stub transport signed in as two users. | `e2e/presence.browser.ts::two_people_see_each_other_move`: the second page shows one remote avatar within 2 m of the first's position after two polls. |  |
| T-029 | `CITY-AVATAR-R012` | Unit | A jsdom canvas with a pointer-lock stub that grants and then refuses. | `tests/engine/avatar/input.test.ts::pointer_lock_and_drag_fallback`: a click requests the lock; `Escape` releases it; a refused lock enables drag look; opening a panel releases the lock. |  |
| T-030 | `CITY-AVATAR-R013` | Unit | The defaults table; a `localStorage` stub; rebinds of `horn` to G and to E; one reset. | `tests/engine/avatar/bindings.test.ts::rebind_conflict_reset_and_no_confirm_key`: rebinding `horn` to `G` works; rebinding it to `E` refuses `BINDING_CONFLICT` naming `interact`; `Reset` restores F; `confirmRun` has no default. |  |

## Negative and boundary cases

- `EnterVehicle` from `Interior` raises `IllegalAvatarTransition` and leaves the mode unchanged.
- Entering a data-driven vehicle (an ambulance on a remediation) is refused with `VEHICLE_NOT_ENTERABLE`.
- A car never leaves road or ground; a boat never leaves water; a plane below 20 m outside a runway stalls to the ground.
- A second transition request during a transition queues and runs after the first ends.
- A gamepad disconnect falls back to keyboard and mouse and shows one notice.
- A touch input while a gamepad is connected is ignored.

## Quality and release proof

`pnpm run typecheck` and `pnpm test -- tests/engine/avatar` pass. The kept work-in-progress modules named in `plan.md` are the starting point; they do not type-check when imported, and the first task makes them type-check.

