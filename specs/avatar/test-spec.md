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

## Negative and boundary cases

- `EnterVehicle` from `Interior` raises `IllegalAvatarTransition` and leaves the mode unchanged.
- Entering a data-driven vehicle (an ambulance on a remediation) is refused with `VEHICLE_NOT_ENTERABLE`.
- A car never leaves road or ground; a boat never leaves water; a plane below 20 m outside a runway stalls to the ground.
- A second transition request during a transition queues and runs after the first ends.
- A gamepad disconnect falls back to keyboard and mouse and shows one notice.
- A touch input while a gamepad is connected is ignored.

## Quality and release proof

`pnpm run typecheck` and `pnpm test -- tests/engine/avatar` pass. The kept work-in-progress modules named in `plan.md` are the starting point; they do not type-check when imported, and the first task makes them type-check.

