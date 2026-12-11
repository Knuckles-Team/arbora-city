# CITY-PERF — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-PERF-R001 Implement and bind the test for Batched meshes per material set.
- [ ] T002 [US1] CITY-PERF-R002 Implement and bind the test for Instancing for repeated pieces.
- [ ] T003 [US1] CITY-PERF-R003 Implement and bind the test for Chunks stream the kit on demand.
- [ ] T004 [US1] CITY-PERF-R004 Implement and bind the test for Distance levels of detail.
- [ ] T005 [US1] CITY-PERF-R005 Implement and bind the test for World generation runs in a worker.
- [ ] T006 [US2] CITY-PERF-R006 Implement and bind the test for Baked lighting and quality tiers.
- [ ] T007 [US2] CITY-PERF-R007 Implement and bind the test for The performance HUD.
- [ ] T008 [US2] CITY-PERF-R009 Implement and bind the test for Leak monitoring.
- [ ] T009 [US1] CITY-PERF-R008 Implement and bind the test for Deterministic CI budgets.
- [ ] T010 [US2] CITY-PERF-R010.1 Implement and bind the test for Per-pass millisecond budgets.
- [ ] T011 [US2] CITY-PERF-R010.2 Implement and bind the test for Cascaded shadows with distance limits.
- [ ] T012 [US2] CITY-PERF-R010.3 Implement and bind the test for GPU frame time comes from timestamp queries.
- [ ] T013 [US2] CITY-PERF-R010.4 Implement and bind the test for Memory budgets per tier.
- [ ] T014 [US2] CITY-PERF-R010.5 Implement and bind the test for Wiring: the render loop times every pass.
- [ ] T015 [US2] CITY-PERF-R010.6 Implement and bind the test for Hot-path proof: pass budgets hold on the GPU runner.
- [ ] T016 [US1] CITY-PERF-R010 Prove the rollup through its child rows: Each render pass has a budget, measured on the GPU (rollup).
- [ ] T017 [US2] CITY-PERF-R011.1 Implement and bind the test for The HUD shows a pass breakdown.
- [ ] T018 [US2] CITY-PERF-R011.2 Implement and bind the test for Frame capture to a file.
- [ ] T019 [US2] CITY-PERF-R011.3 Implement and bind the test for Scene churn leaks nothing.
- [ ] T020 [US2] CITY-PERF-R011.4 Implement and bind the test for Wiring: debug tools load only when asked.
- [ ] T021 [US2] CITY-PERF-R011.5 Implement and bind the test for Hot-path proof: capture a frame and churn without leaks.
- [ ] T022 [US1] CITY-PERF-R011 Prove the rollup through its child rows: Debug tooling shows passes, captures frames and finds leaks (rollup).
- [ ] T023 [US1] CITY-PERF-R012.1 Implement and bind the test for Seeded island terrain.
- [ ] T024 [US1] CITY-PERF-R012.2 Implement and bind the test for A worker generation queue.
- [ ] T025 [US1] CITY-PERF-R012.3 Implement and bind the test for Far-field impostors.
- [ ] T026 [US1] CITY-PERF-R012.4 Implement and bind the test for Far terrain rings.
- [ ] T027 [US1] CITY-PERF-R012.5 Implement and bind the test for Wiring: chunks come from the queue.
- [ ] T028 [US1] CITY-PERF-R012.6 Implement and bind the test for Hot-path proof: fly across the island within budget.
- [ ] T029 [US1] CITY-PERF-R012 Prove the rollup through its child rows: The city is a large island streamed in chunks (rollup).
- [ ] T030 [US3] CITY-PERF-R011.6 Implement and bind the test for The Debug section shows tick rate, worker lag, the event tail and the selected mapping.
- [ ] T031 [US3] CITY-PERF-R011.7 Implement and bind the test for Hot-path proof: the Debug section shows live values for a selected building.
- [ ] T032 [US3] CITY-PERF-R013.1 Implement and bind the test for Frame rate and frame time are sampled into a ring.
- [ ] T033 [US3] CITY-PERF-R013.2 Implement and bind the test for Memory and latency are sampled once per second.
- [ ] T034 [US3] CITY-PERF-R013.3 Implement and bind the test for Player activity is captured, categorised and aggregated.
- [ ] T035 [US3] CITY-PERF-R013.4 Implement and bind the test for The report is generated, exported and sent only through a host sink.
- [ ] T036 [US3] CITY-PERF-R013.5 Implement and bind the test for Wiring: the frame loop, the timer and the session end feed telemetry.
- [ ] T037 [US3] CITY-PERF-R013.6 Implement and bind the test for Hot-path proof: the exported report matches the run.
- [ ] T038 [US3] CITY-PERF-R013 Prove the rollup through its child rows: Telemetry measures frames, memory, latency and activity (rollup).
- [ ] T039 [US2] CITY-PERF-R014.1 Implement and bind the test for Model: each device profile holds the upstream budget numbers.
- [ ] T040 [US2] CITY-PERF-R014.2 Implement and bind the test for Behavior: CI fails when a measured engine number exceeds its budget.
- [ ] T041 [US2] CITY-PERF-R014.3 Implement and bind the test for Behavior: the crowd cap is fixed per session, never adapted by timing.
- [ ] T042 [US2] CITY-PERF-R014.4 Implement and bind the test for Wiring: the performance HUD shows the engine numbers.
- [ ] T043 [US2] CITY-PERF-R014.5 Implement and bind the test for Hot-path proof: the reference route holds the upstream budgets on two profiles.
- [ ] T045 [US2] CITY-PERF-R014 Prove the rollup through its child rows: Upstream engines carry download, start, step and memory budgets per profile (rollup).
- [ ] T044 [US2] CITY-PERF-R015 Implement and bind the test for Skinned characters animate with the three.js mixer until a measured trigger fires.
- [ ] T046 [US2] CITY-PERF-R016.1 Implement and bind the test for Behavior: world matrices update once per frame, and a rig that is not drawn leaves the scene graph.
- [ ] T047 [US2] CITY-PERF-R016.2 Implement and bind the test for Behavior: the particle system drops the oldest by the dropped count, compacts in bulk, and rain follows time.
- [ ] T048 [US2] CITY-PERF-R016.3 Implement and bind the test for Behavior: static city geometry renders as a few draws per material, with per-building identity kept.
- [ ] T049 [US2] CITY-PERF-R016.4 Implement and bind the test for Behavior: shadows draw only near casters, from a cached static map.
- [ ] T050 [US2] CITY-PERF-R016 Prove the rollup through its child rows: The empty city holds 120 fps at the 95th percentile on the reference GPU (rollup).
- [ ] T051 [US1] CITY-PERF-R012.7 Implement and bind the test for Behavior: far terrain rings build a few chunks per update, from the ring samples only.
- [ ] T052 [US2] CITY-PERF-R014.6 Implement and bind the test for Evidence: one command measures the whole frame on a real GPU at each crowd size.
