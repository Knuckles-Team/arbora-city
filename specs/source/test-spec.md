# CITY-SOURCE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-SOURCE-R001` | Unit | The fixture named by the test. | `tests/source/contract.test.ts::arbora_and_demo_sources_satisfy_one_interface`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-SOURCE-R001.1` | Unit | Type-level assertion plus one call of every method on both sources with a stub transport. | `tests/source/contract.test.ts::arbora_and_demo_sources_satisfy_one_interface`: both sources type-check against `CitySource`; every method resolves or rejects with `SourceError`. |  |
| T-003 | `CITY-SOURCE-R001.2` | Unit | One valid fixture per schema, one with an extra `token` field, one with a wrong type. | `tests/source/schemas.test.ts::every_result_is_parsed_and_secret_named_fields_are_dropped`: valid fixtures parse; the `token` field is absent after parse; the wrong type raises `SCHEMA_MISMATCH` naming the operation. |  |
| T-004 | `CITY-SOURCE-R001.3` | Unit | A recording transport; drive every `CitySource` method once. | `tests/source/operations.test.ts::every_op_the_source_calls_is_listed_and_no_other`: the set of recorded operation ids equals the set in `operations.json`; a call to an unlisted id raises `SourceError` `OP_NOT_LISTED` before the transport. |  |
| T-005 | `CITY-SOURCE-R002` | Unit | A stub transport with a 3-page catalog, a timeout on `fleet.status`, and fixtures for the rest. | `tests/source/arbora.test.ts::reads_page_and_combine_without_inventing_facts`: `fleet()` returns 3 pages of servers; the `fleet.status` timeout yields `TransportError` `TIMEOUT` after 5000 ms of fake time; no returned building lacks a catalog entry. |  |
| T-006 | `CITY-SOURCE-R003` | Unit | Drive each of the 25 state and event pairs. | `tests/source/connection.test.ts::every_edge_and_every_illegal_pair`: the 10 table edges reach their target; the 15 other pairs raise `IllegalSourceTransition`; a `Degraded` runtime renders no element with provenance `demo`. |  |
| T-007 | `CITY-SOURCE-R004` | Integration | An Arbora source over a stub transport that returns 0 events for 60 s of fake time, then 3 events. | `tests/engine/liveTick.test.ts::live_mode_moves_only_on_events`: no character position changes in the first 60 s; after the 3 events exactly the 3 mapped effects start; `sim.ts` work generators are never called. |  |
| T-008 | `CITY-SOURCE-R005` | Unit | A stub transport that fails once mid-stream, then answers `CURSOR_EXPIRED` once. | `tests/source/cursors.test.ts::resume_after_degraded_and_gap_on_expiry`: the poll after recovery sends the kept `after_seq`; the expiry produces one `stream.gap` entry and a null cursor. |  |
| T-009 | `CITY-SOURCE-R006` | Unit | Mount with the demo source for 120 s of fake time. | `tests/source/demo.test.ts::every_demo_element_is_labelled`: every building, character, vehicle and feed entry has provenance `demo`; the badge reads `DEMO`. |  |
| T-010 | `CITY-SOURCE-R007` | Unit | A stub transport returning `interval_s: 5`, then `fresh: false`, then `REVISION_CONFLICT` once. | `tests/source/presence.test.ts::polls_at_interval_and_heartbeat_is_flat_and_fenced`: two polls in 10 s of fake time; the heartbeat parameters have exactly the four keys; one retry after the conflict. |  |
| T-011 | `CITY-SOURCE-R008` | Unit | A stub transport answering a preview, then done, then `PLAN_EXPIRED`. | `tests/source/writes.test.ts::preview_then_confirm_and_expired_plan`: the first call carries no `execute`; the confirm carries `execute: true` and the plan reference; the expired plan rejects with `PLAN_EXPIRED`. |  |
| T-012 | `CITY-SOURCE-R009` | Unit | A stub transport: preview, confirm, then one run event 3 s later. | `tests/source/dispatch.test.ts::dispatch_previews_and_shows_the_run_only_from_events`: no bus route exists before the event; the route appears on the event. |  |
| T-013 | `CITY-SOURCE-R007.1` | Unit | A recording transport; the avatar in a car, in a boat and inside a building; a presence fixture with one `self` entity. | `tests/source/presence.test.ts::heartbeat_carries_activity_and_snapshot_marks_self`: a car drive sends `driving` with the vehicle id; a building visit sends `inside` with the building id; the parsed snapshot keeps `self` on one entity. |  |
| T-014 | `CITY-SOURCE-R010` | Unit | The fixture named by the test. | `e2e/source.browser.ts::control_writes_preview_then_execute`: the rollup holds when every child row holds. |  |
| T-015 | `CITY-SOURCE-R010.1` | Unit | Both sources compiled against the extended interface; a host with and without a signed-in user. | `tests/source/contract.test.ts::control_methods_and_capability`: both sources type-check against the extended interface; the demo reports `control: false`. |  |
| T-016 | `CITY-SOURCE-R010.2` | Unit | A recording transport with one fixture per operation in `tests/fixtures/arbora/`. | `tests/source/control.test.ts::each_method_calls_its_operation_with_its_params`: each method records one call with the stated operation and parameters; each fixture parses. |  |
| T-017 | `CITY-SOURCE-R010.3` | Unit | A recording transport that returns a plan, then one that returns no plan; one heartbeat. | `tests/source/control.test.ts::control_writes_preview_with_require_plan_then_execute`: the first call carries `require_plan: true` and no `execute`; a reply with no plan raises `PLAN_MISSING`; the confirm carries `plan_ref` and `execute: true`; the heartbeat never carries `require_plan`. |  |
| T-018 | `CITY-SOURCE-R010.4` | Unit | The demo source at seed 42. | `tests/source/demo.test.ts::demo_refuses_control_writes`: each demo write rejects `DEMO_NO_ACTIONS`; each read returns an empty list. |  |
| T-019 | `CITY-SOURCE-R010.5` | Unit | The packed `operations.json`; one mount with a recording transport. | `tests/source/operations.test.ts::control_ops_are_listed`: `operations.json` lists `approvals.list` and `approvals.get` as `ask`, and `fleet.call`, `approvals.decide` and `evolution.proposals.decide` as `write`. |  |
| T-020 | `CITY-SOURCE-R010.6` | Browser | The embed page with `e2e/fixtures/arboraStub.ts` as the host transport. | `e2e/source.browser.ts::control_writes_preview_then_execute`: the stub records each write twice in order, first with `require_plan: true` and then with `plan_ref` and `execute: true`. |  |

## Negative and boundary cases

- A transport that rejects with `REFUSED` and the code `SCOPE_REQUIRED` moves the connection machine to `Degraded` and the banner names the code; no demo element appears.
- A payload that fails its zod schema raises `SourceError` with `code: 'SCHEMA_MISMATCH'` and the operation id; the engine keeps the last valid snapshot.
- An `events.list` page with `CURSOR_EXPIRED` resets that stream to the oldest retained page and adds one `stream.gap` feed entry.
- A presence poll faster than the returned `interval_s` never reaches the transport.
- A heartbeat refused with `REVISION_CONFLICT` re-reads the snapshot and retries once; a second conflict drops the update.
- A host with `capabilities.heartbeat` false never calls `fleet.city.presence.heartbeat`.
- Every illegal connection transition raises `IllegalSourceTransition` and leaves the state unchanged.

## Quality and release proof

`pnpm test -- tests/source` covers every row. The contract `contracts/arbora-operations.md` lists the provider rows. `tests/source/operations.test.ts` fails when the source calls an operation that `src/source/operations.json` does not list.

