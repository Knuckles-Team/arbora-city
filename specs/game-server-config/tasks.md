# GAME-SERVER-CONFIG — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-SERVER-CONFIG-R001 Implement and bind the test for Load server config.
- [ ] T002 [US1] GAME-SERVER-CONFIG-R002 Implement and bind the test for Validate server config.
- [ ] T003 [US1] GAME-SERVER-CONFIG-R003 Implement and bind the test for Apply default config.
- [ ] T004 [US1] GAME-SERVER-CONFIG-R004 Implement and bind the test for Hot-reload config.
