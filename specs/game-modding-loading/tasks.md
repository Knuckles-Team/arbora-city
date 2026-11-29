# GAME-MODDING-LOADING — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-MODDING-LOADING-R001 Implement and bind the test for Discover mod files.
- [ ] T002 [US1] GAME-MODDING-LOADING-R002 Implement and bind the test for Resolve mod dependencies.
- [ ] T003 [US1] GAME-MODDING-LOADING-R003 Implement and bind the test for Enforce mod load order.
- [ ] T004 [US1] GAME-MODDING-LOADING-R004 Implement and bind the test for Track mod load status.
