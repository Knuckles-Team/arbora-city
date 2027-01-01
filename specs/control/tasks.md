# CITY-CONTROL — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-CONTROL-R001.1 Implement and bind the test for One control action machine.
- [ ] T002 [US1] CITY-CONTROL-R001.2 Implement and bind the test for One confirm dialog shows the plan and waits for the person.
- [ ] T003 [US1] CITY-CONTROL-R001.3 Implement and bind the test for Arbora authorizes every action; the city decides nothing.
- [ ] T004 [US1] CITY-CONTROL-R001.4 Implement and bind the test for Wiring: the runtime builds one controller over the source.
- [ ] T005 [US1] CITY-CONTROL-R001.5 Implement and bind the test for Hot-path proof: a tool run previews, confirms and runs once.
- [ ] T006 [US1] CITY-CONTROL-R001 Prove the rollup through its child rows: Every city write previews, confirms and runs through Arbora (rollup).
- [ ] T007 [US1] CITY-CONTROL-R002.1 Implement and bind the test for A connector building lists and runs its tools.
- [ ] T008 [US2] CITY-CONTROL-R002.2 Implement and bind the test for Approvals wait at a building's door and are decided in place.
- [ ] T009 [US3] CITY-CONTROL-R002.3 Implement and bind the test for The planning office decides evolution proposals.
- [ ] T010 [US2] CITY-CONTROL-R002.4 Implement and bind the test for Wiring: triggers and selection open the control panels.
- [ ] T011 [US2] CITY-CONTROL-R002.5 Implement and bind the test for Hot-path proof: approve, veto and decide in place.
- [ ] T012 [US1] CITY-CONTROL-R002 Prove the rollup through its child rows: Buildings are control points: tools, approvals and proposals (rollup).
- [ ] T013 [US4] CITY-CONTROL-R003.1 Implement and bind the test for A mission follows a run or a work item as an explicit machine.
- [ ] T014 [US4] CITY-CONTROL-R003.2 Implement and bind the test for A person rides along with a run.
- [ ] T015 [US5] CITY-CONTROL-R003.3 Implement and bind the test for The city-wide alert level shows the security stream.
- [ ] T016 [US4] CITY-CONTROL-R003.4 Implement and bind the test for Wiring: events reach the mission and the alert level.
- [ ] T017 [US4] CITY-CONTROL-R003.5 Implement and bind the test for Hot-path proof: follow a run, ride along and see the alert level rise.
- [ ] T018 [US1] CITY-CONTROL-R003 Prove the rollup through its child rows: Missions follow real work, and the alert level shows the system's threat (rollup).
- [ ] T019 [US1] CITY-CONTROL-R004.1 Implement and bind the test for An observation is a bounded snapshot of what the player may see.
- [ ] T020 [US1] CITY-CONTROL-R004.2 Implement and bind the test for Discrete verbs return a typed result and never repeat on retry.
- [ ] T021 [US1] CITY-CONTROL-R004.3 Implement and bind the test for Input batches drive the same input loop as a person.
- [ ] T022 [US1] CITY-CONTROL-R004.4 Implement and bind the test for Debug commands are separate and sandbox-only.
- [ ] T023 [US1] CITY-CONTROL-R004.5 Implement and bind the test for The city hands the host a bounded list of action descriptors and serves no protocol.
- [ ] T024 [US1] CITY-CONTROL-R004.6 Implement and bind the test for Wiring: one command surface serves the interface, replay and the host.
- [ ] T025 [US1] CITY-CONTROL-R004.7 Implement and bind the test for Hot-path proof: the agent route and the player route reach equal state.
- [ ] T026 [US1] CITY-CONTROL-R004 Prove the rollup through its child rows: Agents and people play through one typed player-action contract (rollup).
- [ ] T027 [US1] CITY-CONTROL-R005.1 Implement and bind the test for The host supplies speech; the city keeps no audio.
- [ ] T028 [US1] CITY-CONTROL-R005.2 Implement and bind the test for A phrase table maps speech to player commands.
- [ ] T029 [US1] CITY-CONTROL-R005.3 Implement and bind the test for A matched phrase runs a command and shows its result.
- [ ] T030 [US1] CITY-CONTROL-R005.4 Implement and bind the test for Wiring: the runtime offers voice when the host supplies speech.
- [ ] T031 [US1] CITY-CONTROL-R005.5 Implement and bind the test for Hot-path proof: a spoken phrase runs a player command.
- [ ] T032 [US1] CITY-CONTROL-R005 Prove the rollup through its child rows: Voice commands issue the same player commands (rollup).
- [ ] T033 [US1] CITY-CONTROL-R006 Implement and bind the test for Every host capability reaches the handle, and every host tool names a handle method.
- [ ] T034 [US1] CITY-CONTROL-R007 Implement and bind the test for A person turns a goal into a run: goal, proposed plan, preview, confirm. Needs `agents.plan_propose` (`ARBORA-OPS-R947`).
- [ ] T035 CITY-CONTROL-R008 A person decides in the city what waits for them.
- [ ] T036 CITY-CONTROL-R009 A player talks to the characters of the city.
- [ ] T037 [US1] CITY-CONTROL-R002.6 A connector building opens the app of its connector. Size: L, 1 PR, 8 hours.
  - Files: new: `e2e/control.browser.ts`.
  - Outcome: The person must be able to do there what they can do in the app of any other front door.
  - Refusal triggers: n/a: the row states no refusal.
  - Accept: `e2e/control.browser.ts::a_building_opens_the_app_of_its_connector`.
