# GAME-AUDIO-MIXING — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AUDIO-MIXING-R001 Implement and bind the test for Mix audio channels.
- [ ] T002 [US1] GAME-AUDIO-MIXING-R002 Implement and bind the test for Apply volume envelope.
- [ ] T003 [US1] GAME-AUDIO-MIXING-R003 Implement and bind the test for Duck audio.
- [ ] T004 [US1] GAME-AUDIO-MIXING-R004 Implement and bind the test for Prioritize channels.
- [ ] T005 [US1] GAME-AUDIO-MIXING-R005 Implement and bind the test for Crossfade channels.
