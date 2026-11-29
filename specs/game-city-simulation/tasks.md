# GAME-SIMULATION — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-SIMULATION-R001 Prove the rollup through its child rows: Tile map creation.
- [ ] T002 [US1] GAME-SIMULATION-R001.1 Implement and bind the test for Load time.
- [ ] T003 [US1] GAME-SIMULATION-R002 Implement and bind the test for Terrain generation.
- [ ] T004 [US1] GAME-SIMULATION-R003 Implement and bind the test for Road placement.
- [ ] T005 [US1] GAME-SIMULATION-R004 Implement and bind the test for Zone assignment.
- [ ] T006 [US2] GAME-SIMULATION-R005 Prove the rollup through its child rows: Citizen pool creation.
- [ ] T007 [US2] GAME-SIMULATION-R005.1 Implement and bind the test for Citizen validity.
- [ ] T008 [US2] GAME-SIMULATION-R006 Prove the rollup through its child rows: Citizen movement.
- [ ] T009 [US2] GAME-SIMULATION-R006.1 Implement and bind the test for Destination reach.
