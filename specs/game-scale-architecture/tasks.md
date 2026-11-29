# GAME-SCALE-ARCHITECTURE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-SCALE-ARCHITECTURE-R001 Implement and bind the test for Mesh server nodes.
- [ ] T002 [US1] GAME-SCALE-ARCHITECTURE-R002 Implement and bind the test for Shard the city.
- [ ] T003 [US1] GAME-SCALE-ARCHITECTURE-R003 Implement and bind the test for Route player to shard.
- [ ] T004 [US1] GAME-SCALE-ARCHITECTURE-R004 Implement and bind the test for Sync state between shards.
- [ ] T005 [US2] GAME-SCALE-ARCHITECTURE-R005 Implement and bind the test for Handle player cross-shard.
- [ ] T006 [US2] GAME-SCALE-ARCHITECTURE-R006 Implement and bind the test for Distribute NPCs across shards.
- [ ] T007 [US2] GAME-SCALE-ARCHITECTURE-R007 Implement and bind the test for Distribute AI players across shards.
- [ ] T008 [US2] GAME-SCALE-ARCHITECTURE-R008 Implement and bind the test for Distribute human players across shards.
- [ ] T009 [US3] GAME-SCALE-ARCHITECTURE-R009 Implement and bind the test for Mesh health monitoring.
- [ ] T010 [US3] GAME-SCALE-ARCHITECTURE-R010 Implement and bind the test for Handle mesh failure.
- [ ] T011 [US3] GAME-SCALE-ARCHITECTURE-R011 Implement and bind the test for Scale mesh dynamically.
- [ ] T012 [US3] GAME-SCALE-ARCHITECTURE-R012 Implement and bind the test for Mesh message bus.
