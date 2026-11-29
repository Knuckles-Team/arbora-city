# GAME-AUDIO — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AUDIO-R001 Prove the rollup through its child rows: Audio initialization.
- [ ] T002 [US1] GAME-AUDIO-R001.1 Implement and bind the test for Missing assets.
- [ ] T003 [US1] GAME-AUDIO-R002 Prove the rollup through its child rows: Ambient track.
- [ ] T004 [US1] GAME-AUDIO-R002.1 Implement and bind the test for Ambience start time.
- [ ] T005 [US2] GAME-AUDIO-R003 Implement and bind the test for Gunshot sound.
- [ ] T006 [US2] GAME-AUDIO-R004 Implement and bind the test for Engine sound.
- [ ] T007 [US2] GAME-AUDIO-R005 Prove the rollup through its child rows: Mute toggle.
- [ ] T008 [US2] GAME-AUDIO-R005.1 Implement and bind the test for Mute response time.
