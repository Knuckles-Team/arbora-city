# GAME-AUDIO-REVERB — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AUDIO-REVERB-R001 Implement and bind the test for Define reverb types.
- [ ] T002 [US1] GAME-AUDIO-REVERB-R002 Implement and bind the test for Apply reverb to sound.
- [ ] T003 [US1] GAME-AUDIO-REVERB-R003 Implement and bind the test for Adjust reverb decay.
- [ ] T004 [US2] GAME-AUDIO-REVERB-R004 Implement and bind the test for Adjust reverb pre-delay.
- [ ] T005 [US2] GAME-AUDIO-REVERB-R005 Implement and bind the test for Create reverb zone.
- [ ] T006 [US2] GAME-AUDIO-REVERB-R006 Implement and bind the test for Transition reverb.
