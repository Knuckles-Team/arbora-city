# CITY-ARCH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-ARCH-R001` | Unit | Seed 42 and two generation orders. | `tests/engine/arch/ids.test.ts::ids_streams_and_quantisation`: the same parent, type and index give one id in 1000 calls; generating body 3 before or after body 5 yields equal bodies; a position round-trips within 0.5 cm on two platforms' integer paths. |  |
| T-002 | `CITY-ARCH-R002` | Unit | An Earth-sized body and 4 anchors. | `tests/engine/arch/frames.test.ts::antimeridian_centimetre_offsets_round_trip`: forward then inverse returns the input within 1 mm at the antimeridian and 3 other anchors; no float32 vertex receives a coordinate above 10000 m. |  |
| T-003 | `CITY-ARCH-R003` | Unit | A walker, a turning vessel and one rebase. | `tests/engine/arch/rebase.test.ts::rebase_keeps_ids_and_dismount_inherits_velocity`: a walker crossing 2000 m keeps its id and world position within 1 mm; the render offset changes once; a dismount from a vessel turning at 0.2 rad/s inherits tangential velocity within 1%. |  |
| T-004 | `CITY-ARCH-R004` | Unit | Drive every state and event pair; two requests and an incomplete destination. | `tests/engine/arch/handoff.test.ts::edges_supersede_degraded_and_single_ownership`: all listed edges hold and others raise; request 2 supersedes queued request 1; an incomplete destination ends in `Degraded` with the old frame; ownership switches exactly once. |  |
| T-005 | `CITY-ARCH-R005` | Unit | A camera jump with 100 queued requests. | `tests/engine/arch/streaming.test.ts::priority_bounds_discard_and_one_height_field`: a collision tile outranks 20 visual tiles; 100 requests keep 64 with 2 in flight; an expired request is discarded; a stale-version result is dropped; collision and terrain heights are equal at 100 sample points. |  |
| T-006 | `CITY-ARCH-R006` | Unit | One colony, 2 days of events, two runs. | `tests/engine/arch/aggregate.test.ts::due_by_sim_time_and_demoted_totals_match`: one simulated day with a colony active and with it demoted gives equal ledger totals and cargo destinations, and the same due order; catch-up never runs over 5 ticks per frame. |  |
| T-007 | `CITY-ARCH-R007` | Unit | A scripted view change and a memory gauge. | `tests/engine/arch/limits.test.ts::one_renderer_tier_steps_and_declared_workload`: one renderer instance persists across 3 view changes; the tier drops before the memory budget is passed; the declared workload equals the constants of the session server. |  |
| T-008 | `CITY-ARCH-R008` | Browser | The embed page at seed 42, delayed tile responses and one save. | `e2e/arch.browser.ts::globe_to_settlement_and_orbit_to_doorstep`: ids match at every step; no frame waits on delayed detail; the returned entrance equals the first. |  |
| T-009 | `CITY-ARCH-R009` | Browser | A turning ship fixture, a delayed tile and a context loss. | `e2e/arch.browser.ts::moving_interior_and_interrupted_approach`: the character has one owner at all times; velocity at exit matches the berth within 1%; after the restore one contact scene exists and the save digest matches. |  |
| T-010 | `CITY-ARCH-R010` | Browser | Two day runs and the soak report. | `e2e/arch.browser.ts::aggregation_and_soak_report`: active and demoted totals match; the soak report lists the 6 metrics; resident memory stays at or under 3072 MiB. |  |

## Negative and boundary cases

- A float32 vertex that receives a coordinate above 10000 m fails the frame test.
- A rebase that changes an id fails the rebase test.
- A handoff that switches ownership twice fails the machine test.
- A request with an expired version is discarded and never uploaded.
- A dismount without clearance data refuses and keeps the player seated.

## Quality and release proof

`pnpm test -- tests/engine/arch` covers `R001` to `R007`. `pnpm run test:e2e -- arch` runs the three acceptance rows on both renderer backends.
