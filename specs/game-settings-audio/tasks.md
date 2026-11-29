# GAME-SETTINGS-AUDIO — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-SETTINGS-AUDIO-R001 Implement and bind the test for Set master volume.
- [ ] T002 [US1] GAME-SETTINGS-AUDIO-R002 Implement and bind the test for Set music volume.
- [ ] T003 [US1] GAME-SETTINGS-AUDIO-R003 Implement and bind the test for Set SFX volume.
- [ ] T004 [US1] GAME-SETTINGS-AUDIO-R004 Implement and bind the test for Set voice volume.
- [ ] T005 [US2] GAME-SETTINGS-AUDIO-R005 Implement and bind the test for Toggle audio mute.
- [ ] T006 [US2] GAME-SETTINGS-AUDIO-R006 Implement and bind the test for Save audio settings.
- [ ] T007 [US2] GAME-SETTINGS-AUDIO-R007 Implement and bind the test for Load audio settings.
- [ ] T008 [US2] GAME-SETTINGS-AUDIO-R008 Implement and bind the test for Apply audio preset.
