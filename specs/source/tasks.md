# CITY-SOURCE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-SOURCE-R001.1 Implement and bind the test for The CitySource interface.
- [ ] T002 [US1] CITY-SOURCE-R001.2 Implement and bind the test for One zod schema per payload.
- [ ] T003 [US1] CITY-SOURCE-R001.3 Implement and bind the test for The closed operation list.
- [ ] T004 [US1] CITY-SOURCE-R001 Prove the rollup through its child rows: The CitySource contract (rollup).
- [ ] T005 [US1] CITY-SOURCE-R002 Implement and bind the test for The Arbora source over an injected transport.
- [ ] T006 [US2] CITY-SOURCE-R003 Implement and bind the test for The source connection is an explicit state machine.
- [ ] T007 [US1] CITY-SOURCE-R004 Implement and bind the test for Arbora events drive the city tick.
- [ ] T008 [US2] CITY-SOURCE-R005 Implement and bind the test for Stream cursors resume and report gaps.
- [ ] T009 [US3] CITY-SOURCE-R006 Implement and bind the test for The demo source is labelled everywhere.
- [ ] T010 [US4] CITY-SOURCE-R007 Implement and bind the test for Presence polls the snapshot and publishes a flat heartbeat.
- [ ] T011 [US4] CITY-SOURCE-R008 Implement and bind the test for Writes preview first and confirm through the handle.
- [ ] T012 [US1] CITY-SOURCE-R009 Implement and bind the test for The city shows a run only from its events, and plans none itself yet.
- [ ] T013 [US4] CITY-SOURCE-R007.1 Implement and bind the test for The heartbeat carries activity, and the snapshot marks the caller.
- [ ] T014 [US4] CITY-SOURCE-R010.1 Implement and bind the test for The interface gains control methods.
- [ ] T015 [US4] CITY-SOURCE-R010.2 Implement and bind the test for Each control method maps to one listed operation.
- [ ] T016 [US4] CITY-SOURCE-R010.3 Implement and bind the test for Every control write asks Arbora for a plan.
- [ ] T017 [US3] CITY-SOURCE-R010.4 Implement and bind the test for The demo source refuses control.
- [ ] T018 [US4] CITY-SOURCE-R010.5 Implement and bind the test for Wiring: the runtime exposes the control capability to the controller.
- [ ] T019 [US4] CITY-SOURCE-R010.6 Implement and bind the test for Hot-path proof: control writes preview, then execute.
- [ ] T020 [US1] CITY-SOURCE-R010 Prove the rollup through its child rows: The source carries control writes through the plan flow (rollup).
- [ ] T021 [US3] CITY-SOURCE-R011 Prove the rollup through its child rows: Scenario scripts drive the demo source with timed events (rollup).
- [ ] T022 [US3] CITY-SOURCE-R011.1 Implement and bind the test for A scenario is a JSON document of timed steps.
- [ ] T023 [US3] CITY-SOURCE-R011.2 Implement and bind the test for The scenario player is an explicit state machine on the simulation clock.
- [ ] T024 [US3] CITY-SOURCE-R011.3 Implement and bind the test for The bundled scenarios cover every event kind and state the mapping names.
- [ ] T025 [US3] CITY-SOURCE-R011.4 Implement and bind the test for Wiring: the build ships the scenarios and their schema.
- [ ] T026 [US3] CITY-SOURCE-R011.5 Implement and bind the test for Hot-path proof: every bundled scenario plays in the browser and shows its forms.
- [ ] T027 [US1] CITY-SOURCE-R012 Implement and bind the test for Engine modules reach Arbora only through the injected source.
- [x] T028 [US1] CITY-SOURCE-R013 Implement and bind the test for The source reads and writes the shapes Arbora serves for the fleet and the edit layer.
- [ ] T034 [US5] CITY-SOURCE-R014 Prove the rollup through its child rows: The source carries the planet edit log (rollup).
- [ ] T036 [US4] CITY-SOURCE-R015 Implement and bind the test for The tool list reads the served catalog.
- [ ] T037 [US4] CITY-SOURCE-R016 Implement and bind the test for Approvals use the served shapes.
- [ ] T038 [US4] CITY-SOURCE-R017 Implement and bind the test for The proposal list reads the served shape.
- [ ] T036 [US5] CITY-SOURCE-R014.1 Implement and bind the test for The interface gains the planet edit methods.
- [ ] T029 [US5] CITY-SOURCE-R014.2 Implement and bind the test for Six listed operations carry the edits.
- [ ] T030 [US5] CITY-SOURCE-R014.3 Implement and bind the test for One confirmed grant covers the edits of a session.
- [ ] T031 [US5] CITY-SOURCE-R014.4 Implement and bind the test for The demo source keeps edits in the local save.
- [ ] T032 [US5] CITY-SOURCE-R014.5 Implement and bind the test for Wiring: the world authority owns the planet methods.
- [ ] T033 [US5] CITY-SOURCE-R014.6 Implement and bind the test for Hot-path proof: edits survive through the source.
- [ ] T035 [US5] CITY-SOURCE-R014.7 Implement and bind the test for Owner actions and large brushes have their own previews.
