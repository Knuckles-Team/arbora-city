# GAME-SOUND-SPATIAL — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-SOUND-SPATIAL-R001 Implement and bind the test for Play spatial sound.
- [ ] T002 [US1] GAME-SOUND-SPATIAL-R002 Implement and bind the test for Attenuate by distance.
- [ ] T003 [US1] GAME-SOUND-SPATIAL-R003 Implement and bind the test for Orient sound to listener.
- [ ] T004 [US2] GAME-SOUND-SPATIAL-R004 Implement and bind the test for Occlude sound.
- [ ] T005 [US2] GAME-SOUND-SPATIAL-R005 Implement and bind the test for Update listener position.
- [ ] T006 [US2] GAME-SOUND-SPATIAL-R006 Implement and bind the test for Stop spatial sound.
