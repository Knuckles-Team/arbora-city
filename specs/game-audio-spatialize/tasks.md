# GAME-AUDIO-SPATIALIZE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AUDIO-SPATIALIZE-R001 Implement and bind the test for Position audio source.
- [ ] T002 [US1] GAME-AUDIO-SPATIALIZE-R002 Implement and bind the test for Apply distance attenuation.
- [ ] T003 [US1] GAME-AUDIO-SPATIALIZE-R003 Implement and bind the test for Apply Doppler shift.
