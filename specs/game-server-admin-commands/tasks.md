# GAME-SERVER-ADMIN-CMDS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-SERVER-ADMIN-CMDS-R001 Implement and bind the test for Define admin commands.
- [ ] T002 [US1] GAME-SERVER-ADMIN-CMDS-R002 Implement and bind the test for Check admin permissions.
- [ ] T003 [US1] GAME-SERVER-ADMIN-CMDS-R003 Implement and bind the test for Execute admin command.
- [ ] T004 [US1] GAME-SERVER-ADMIN-CMDS-R004 Implement and bind the test for Log admin command.
