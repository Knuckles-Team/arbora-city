# GAME-PLAYER-HEALTH-REGEN — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-PLAYER-HEALTH-REGEN-R001 Implement and bind the test for Set regen rate.
- [ ] T002 [US1] GAME-PLAYER-HEALTH-REGEN-R002 Implement and bind the test for Start regen.
- [ ] T003 [US1] GAME-PLAYER-HEALTH-REGEN-R003 Implement and bind the test for Pause regen on damage.
- [ ] T004 [US1] GAME-PLAYER-HEALTH-REGEN-R004 Implement and bind the test for Increase regen.
