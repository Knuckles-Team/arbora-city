# GAME-NPC-VISIBILITY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-VISIBILITY-R001 Implement and bind the test for Set NPC draw distance.
- [ ] T002 [US1] GAME-NPC-VISIBILITY-R002 Implement and bind the test for Toggle NPC LOD visibility.
- [ ] T003 [US1] GAME-NPC-VISIBILITY-R003 Implement and bind the test for Cull occluded NPCs.
- [ ] T004 [US1] GAME-NPC-VISIBILITY-R004 Implement and bind the test for Optimize visibility.
