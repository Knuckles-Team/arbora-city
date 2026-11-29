# GAME-NPC-FLEE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-FLEE-R001 Implement and bind the test for Trigger NPC flee.
- [ ] T002 [US1] GAME-NPC-FLEE-R002 Implement and bind the test for Calculate flee path.
- [ ] T003 [US1] GAME-NPC-FLEE-R003 Implement and bind the test for Select flee destination.
- [ ] T004 [US1] GAME-NPC-FLEE-R004 Implement and bind the test for Stop flee on threat removed.
