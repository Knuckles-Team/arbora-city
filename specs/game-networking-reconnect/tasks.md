# GAME-NETWORKING-RECONNECT — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NETWORKING-RECONNECT-R001 Implement and bind the test for Initiate reconnection.
- [ ] T002 [US1] GAME-NETWORKING-RECONNECT-R002 Implement and bind the test for Apply backoff.
- [ ] T003 [US1] GAME-NETWORKING-RECONNECT-R003 Implement and bind the test for Queue network events.
- [ ] T004 [US1] GAME-NETWORKING-RECONNECT-R004 Implement and bind the test for Sync state on reconnect.
