# CITY-CONTROL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-CONTROL-R001` | Unit | The fixture named by the test. | `e2e/control.browser.ts::a_tool_run_previews_confirms_and_runs_once`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-CONTROL-R001.1` | Unit | Drive each of the 72 state and event pairs; two overlapping requests. | `tests/engine/control/actionMachine.test.ts::every_edge_and_every_illegal_pair`: the 13 table edges reach their targets; the other 59 pairs raise `IllegalControlTransition`; a second request refuses `CONTROL_BUSY`. |  |
| T-003 | `CITY-CONTROL-R001.2` | Unit | A jsdom container; one request in `AwaitingConfirm` with `expiresAt` 30 s ahead under fake timers; key presses and one `confirm` dispatch. | `tests/engine/control/confirmDialog.test.ts::focus_starts_on_cancel_and_expiry_closes`: the dialog opens with focus on `Cancel`; `Enter` there cancels; `Run` confirms once; the countdown at zero moves the machine to `Expired`; a `confirm` dispatch reaches the same state as `Run`. |  |
| T-004 | `CITY-CONTROL-R001.3` | Unit | A recording stub transport; one request of each kind; the demo source; a scan of the `CityAction` union, `src/engine/mapping/catalog.json` and `kit/families.json`. | `tests/engine/control/authorize.test.ts::every_write_previews_and_confirms_through_the_source` and `tests/engine/control/noCombat.test.ts::no_action_harms_an_entity`: a recording transport sees each write twice, once without `execute` and once with `execute: true` and the plan reference; each listed code has one text line; the demo refuses with zero transport calls; no `CityAction` type, catalog form or kit family id matches `weapon`, `attack`, `shoot`, `kill` or `health`. |  |
| T-005 | `CITY-CONTROL-R001.4` | Integration | Mount with a recording transport; dispatch `dispatchTask` and `saveEdits`. | `tests/engine/control/wiring.test.ts::one_controller_carries_every_write`: one controller exists per mount; `dispatchTask` and `saveEdits` pass through `ControlActionMachine`. |  |
| T-006 | `CITY-CONTROL-R001.5` | Browser | The embed page with `e2e/fixtures/arboraStub.ts` injected as the host transport; one connector building with one tool. | `e2e/control.browser.ts::a_tool_run_previews_confirms_and_runs_once`: the stub sees one preview call and one execute call with the plan reference; the result panel shows the result; a cancelled second run sends no execute call. |  |
| T-007 | `CITY-CONTROL-R002` | Unit | The fixture named by the test. | `e2e/control.browser.ts::approve_veto_and_proposal_decide_in_place`: the rollup holds when every child row holds. |  |
| T-008 | `CITY-CONTROL-R002.1` | Unit | A tool fixture whose schema holds a string, an integer with bounds, a boolean, an enum, a string array, a 2-level object and a `password` field; a 10000-character result. | `tests/engine/control/toolBoard.test.ts::schema_form_secret_fields_and_truncated_result`: a fixture schema with each field kind builds the matching inputs; a `password` field is masked and absent from the log; a 10000-character result shows 4096 characters; `Run` sends one `tool` request. |  |
| T-009 | `CITY-CONTROL-R002.2` | Unit | An `approvals.list` fixture with one `fleet.call` item, one other item and one item proposed by the caller. | `tests/engine/control/approvals.test.ts::items_stand_at_their_building_and_decide_with_the_digest`: a `fleet.call` item stands at its server's building and another at the city hall; the decide request carries the shown digest; an own item has no `Approve` button; an empty reason refuses before the source. |  |
| T-010 | `CITY-CONTROL-R002.3` | Unit | An `evolution.proposals.list` fixture with one proposal in each state; the event arrives 2 s after `Done`. | `tests/engine/control/proposals.test.ts::only_under_review_proposals_are_decided_and_effects_wait_for_events`: only the `under_review` row shows buttons; the request carries the digest; no crane appears before the event. |  |
| T-011 | `CITY-CONTROL-R002.4` | Unit | One connector building reached by its door trigger and by the inspector; mounts with `capabilities.control` true and false. | `tests/engine/control/wiring.test.ts::triggers_and_inspector_open_the_same_panels`: the trigger and the inspector button open the same panel for one building; the loop starts only with `capabilities.control`. |  |
| T-012 | `CITY-CONTROL-R002.5` | Browser | The stub transport with two pending approvals and one proposal under review. | `e2e/control.browser.ts::approve_veto_and_proposal_decide_in_place`: the stub records one granted and one denied decision with their digests, and one approved proposal; each sent a preview first. |  |
| T-013 | `CITY-CONTROL-R003` | Unit | The fixture named by the test. | `e2e/control.browser.ts::follow_a_run_ride_along_and_see_the_alert_level`: the rollup holds when every child row holds. |  |
| T-014 | `CITY-CONTROL-R003.1` | Unit | Drive each of the 30 state and event pairs; a 4-node execution graph fixture; 120 s of fake time with no event. | `tests/engine/control/mission.test.ts::every_edge_route_from_graph_and_lost_after_silence`: the 11 edges hold and the 19 other pairs raise; a 4-node graph gives 4 stops at the stated buildings; a stop turns `done` only on its event; 120 s of silence sends `RunLost`. |  |
| T-015 | `CITY-CONTROL-R003.2` | Unit | A followed run with its bus at 2.5 m and 4 m from the avatar; steering input while riding; a finish event. | `tests/engine/control/mission.test.ts::ride_along_follows_without_steering`: boarding at 2.5 m succeeds and at 4 m refuses; steering input while riding leaves the bus path unchanged; the finish alights at the last stop. |  |
| T-016 | `CITY-CONTROL-R003.3` | Unit | Event windows for each level; a calm window following level 4 over 20 minutes of fake time. | `tests/engine/control/alertLevel.test.ts::levels_follow_the_window_and_fall_slowly`: each fixture window gives the stated level; a calm window after level 4 steps down one level per 5 minutes; the HUD text and glyph change with the level. |  |
| T-017 | `CITY-CONTROL-R003.4` | Unit | A followed run and one step event; one `deny` verdict. | `tests/engine/control/wiring.test.ts::events_reach_mission_and_alert_level`: a step event of the followed run advances the mission; a `deny` verdict raises the level. |  |
| T-018 | `CITY-CONTROL-R003.5` | Browser | The stub transport serving one run with 3 steps, then 3 `deny` verdicts. | `e2e/control.browser.ts::follow_a_run_ride_along_and_see_the_alert_level`: the HUD shows 3 stops `done` and the state `Finished`; the avatar stands at the last stop; the alert meter reads `3 High`. |  |

## Negative and boundary cases

- A second request while one is open refuses `CONTROL_BUSY` and sends nothing.
- `Enter` on the focused `Cancel` button cancels; no key confirms without focus on `Run`.
- An expired countdown moves the request to `Expired` and sends no execute call.
- Every demo action refuses `DEMO_NO_ACTIONS` with zero transport calls.
- An approval with an empty reason refuses before the source; an own item shows no `Approve` button.
- A proposal outside `under_review` shows no decision button.
- Boarding from 4 m refuses; steering while riding changes nothing.
- Every illegal action and mission pair raises its named error and leaves the state unchanged.

## Quality and release proof

`pnpm test -- tests/engine/control` and `pnpm run test:e2e -- control` pass. The authorization proof is the recording stub of `e2e/fixtures/arboraStub.ts`, which records a preview before each execute call.
