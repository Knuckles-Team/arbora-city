# CITY-AGENTS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-AGENTS-R001 Prove the rollup through its child rows: The inhabitants are the registered agents (rollup).
- [ ] T002 [US1] CITY-AGENTS-R001.1 Implement and bind the test for One inhabitant per registered agent.
- [ ] T003 [US1] CITY-AGENTS-R001.2 Implement and bind the test for No engine code names an agent.
- [ ] T004 [US1] CITY-AGENTS-R001.3 Implement and bind the test for Look comes from the id, the name comes from the registry.
- [ ] T005 [US1] CITY-AGENTS-R002 Implement and bind the test for Faction is the agent pack.
- [ ] T006 [US1] CITY-AGENTS-R003 Prove the rollup through its child rows: Routines are the scheduled loops (rollup).
- [ ] T007 [US1] CITY-AGENTS-R003.1 Implement and bind the test for Each schedule is one routine on the board.
- [ ] T008 [US1] CITY-AGENTS-R003.2 Implement and bind the test for An inhabitant waits at its door before a scheduled run.
- [ ] T009 [US1] CITY-AGENTS-R003.3 Implement and bind the test for A paused schedule is a sleeping citizen.
- [ ] T010 [US1] CITY-AGENTS-R004 Prove the rollup through its child rows: The current task is the live run (rollup).
- [ ] T011 [US1] CITY-AGENTS-R004.1 Implement and bind the test for Task state maps to the citizen state.
- [ ] T012 [US1] CITY-AGENTS-R004.2 Implement and bind the test for A run step sends the citizen to the tool's building.
- [ ] T013 [US1] CITY-AGENTS-R004.3 Implement and bind the test for An approval holds its citizen at the approvals desk.
- [ ] T014 [US1] CITY-AGENTS-R005 Prove the rollup through its child rows: Memory is read through Arbora (rollup).
- [ ] T015 [US1] CITY-AGENTS-R005.1 Implement and bind the test for Memory size is the satchel.
- [ ] T016 [US1] CITY-AGENTS-R005.2 Implement and bind the test for A memory entry is read on request and shown as served.
- [ ] T017 [US1] CITY-AGENTS-R006 Implement and bind the test for Reputation is the evaluation score.
- [ ] T018 [US1] CITY-AGENTS-R007 Prove the rollup through its child rows: Speech is the agent's real output (rollup).
- [ ] T019 [US1] CITY-AGENTS-R007.1 Implement and bind the test for The bubble shows the latest served run text.
- [ ] T020 [US1] CITY-AGENTS-R007.2 Implement and bind the test for No invented dialogue path exists.
- [ ] T021 [US2] CITY-AGENTS-R008 Implement and bind the test for Background crowds are scenery and say so.
- [ ] T022 [US1] CITY-AGENTS-R009 Implement and bind the test for An inhabitant's trips reuse the one router.
- [ ] T023 [US1] CITY-AGENTS-R010 Implement and bind the test for A hand-off is two citizens meeting.
- [ ] T024 [US1] CITY-AGENTS-R011 Implement and bind the test for A refused agent read degrades honestly and keeps the roster.
- [ ] T025 [US1] CITY-AGENTS-R012 Implement and bind the test for No inhabitant fights, flees or harms.
- [ ] T026 [US1] CITY-AGENTS-R013 Implement and bind the test for The same events give the same inhabitants.
- [ ] T027 [US1] CITY-AGENTS-R014 Implement and bind the test for Selecting an inhabitant shows every fact with its source or its gap.
- [ ] T028 [US1] CITY-AGENTS-R015 Implement and bind the test for What an agent made stands in the city.
- [ ] T029 [US1] CITY-AGENTS-R016 Implement and bind the test for Hot-path proof: watch a real run and open what it made.
