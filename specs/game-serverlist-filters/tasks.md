# GAME-SERVERLIST-FILTERS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-SERVERLIST-FILTERS-R001 Implement and bind the test for Filter by player count.
- [ ] T002 [US1] GAME-SERVERLIST-FILTERS-R002 Implement and bind the test for Filter by game mode.
- [ ] T003 [US1] GAME-SERVERLIST-FILTERS-R003 Implement and bind the test for Search server name.
- [ ] T004 [US1] GAME-SERVERLIST-FILTERS-R004 Implement and bind the test for Save filter preset.
- [ ] T005 [US1] GAME-SERVERLIST-FILTERS-R005 Implement and bind the test for Apply filter preset.
