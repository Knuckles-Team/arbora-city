# CITY-VOYAGE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-VOYAGE-R001 Prove the rollup through its child rows: Work in flight is a ship (rollup).
- [ ] T002 [US1] CITY-VOYAGE-R001.1 Implement and bind the test for A ship has one explicit lifecycle.
- [ ] T003 [US1] CITY-VOYAGE-R001.2 Implement and bind the test for A ship exists only because an event exists.
- [ ] T004 [US1] CITY-VOYAGE-R002 Prove the rollup through its child rows: Ship class follows the run kind (rollup).
- [ ] T005 [US1] CITY-VOYAGE-R002.1 Implement and bind the test for A tool call is a courier.
- [ ] T006 [US1] CITY-VOYAGE-R002.2 Implement and bind the test for A bulk ingest is a freighter.
- [ ] T007 [US1] CITY-VOYAGE-R002.3 Implement and bind the test for A long workflow run is a capital ship.
- [ ] T008 [US1] CITY-VOYAGE-R002.4 Implement and bind the test for Tenant provisioning is a colony ship.
- [ ] T009 [US1] CITY-VOYAGE-R003 Prove the rollup through its child rows: Fuel is the run budget (rollup).
- [ ] T010 [US1] CITY-VOYAGE-R003.1 Implement and bind the test for The fuel gauge is the token and cost budget.
- [ ] T011 [US1] CITY-VOYAGE-R003.2 Implement and bind the test for An empty tank coasts the ship.
- [ ] T012 [US2] CITY-VOYAGE-R004 Prove the rollup through its child rows: Gates, jumps and wormholes are routes (rollup).
- [ ] T013 [US2] CITY-VOYAGE-R004.1 Implement and bind the test for A warp gate is a multiplexer route to a connector.
- [ ] T014 [US2] CITY-VOYAGE-R004.2 Implement and bind the test for A jump is an agent-to-agent call across tenants.
- [ ] T015 [US2] CITY-VOYAGE-R004.3 Implement and bind the test for A wormhole is a federated query.
- [ ] T016 [US2] CITY-VOYAGE-R005 Prove the rollup through its child rows: Admission is docking (rollup).
- [ ] T017 [US2] CITY-VOYAGE-R005.1 Implement and bind the test for An admitted call docks and proceeds.
- [ ] T018 [US2] CITY-VOYAGE-R005.2 Implement and bind the test for A refused call is turned away with its code.
- [ ] T019 [US2] CITY-VOYAGE-R005.3 Implement and bind the test for A rate-limited call waits in a queue ring.
- [ ] T020 [US3] CITY-VOYAGE-R006 Prove the rollup through its child rows: A run launches, flies and lands (rollup).
- [ ] T021 [US3] CITY-VOYAGE-R006.1 Implement and bind the test for A previewed plan waits on the pad; confirm launches it.
- [ ] T022 [US3] CITY-VOYAGE-R006.2 Implement and bind the test for Flight follows an arc whose length is the measured duration.
- [ ] T023 [US3] CITY-VOYAGE-R006.3 Implement and bind the test for Parallel fan-out is a squadron.
- [ ] T024 [US3] CITY-VOYAGE-R006.4 Implement and bind the test for Sandbox runs are rovers and scheduled loops are drones.
- [ ] T025 [US1] CITY-VOYAGE-R007 Prove the rollup through its child rows: Fleets stay readable (rollup).
- [ ] T026 [US1] CITY-VOYAGE-R007.1 Implement and bind the test for A ship cap merges convoys and the inspector shows only facts.
