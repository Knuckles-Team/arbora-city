# GAME-PLATFORM — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-PLATFORM-R001 Prove the rollup through its child rows: Engine bootstrap.
- [ ] T002 [US1] GAME-PLATFORM-R001.1 Implement and bind the test for Timeout handling.
- [ ] T003 [US1] GAME-PLATFORM-R002 Prove the rollup through its child rows: Thread split.
- [ ] T004 [US1] GAME-PLATFORM-R002.1 Implement and bind the test for Message serialization.
- [ ] T005 [US1] GAME-PLATFORM-R003 Prove the rollup through its child rows: Render target.
- [ ] T006 [US2] GAME-PLATFORM-R003.1 Implement and bind the test for Frame pacing.
- [ ] T007 [US2] GAME-PLATFORM-R004 Prove the rollup through its child rows: Configuration file.
- [ ] T008 [US2] GAME-PLATFORM-R004.1 Implement and bind the test for Config defaults.
- [ ] T009 [US2] GAME-PLATFORM-R005 Prove the rollup through its child rows: Build script.
- [ ] T010 [US2] GAME-PLATFORM-R005.1 Implement and bind the test for Distribution package.
