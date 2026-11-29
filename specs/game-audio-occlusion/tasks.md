# GAME-AUDIO-OCCLUSION — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AUDIO-OCCLUSION-R001 Implement and bind the test for Detect occlusion.
- [ ] T002 [US1] GAME-AUDIO-OCCLUSION-R002 Implement and bind the test for Apply occlusion attenuation.
- [ ] T003 [US1] GAME-AUDIO-OCCLUSION-R003 Implement and bind the test for Apply occlusion muffling.
