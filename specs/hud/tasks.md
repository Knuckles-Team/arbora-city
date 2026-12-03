# CITY-HUD — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-HUD-R001 Implement and bind the test for Selection inspector panel.
- [ ] T002 [US2] CITY-HUD-R002 Implement and bind the test for Activity feed panel.
- [ ] T003 [US3] CITY-HUD-R006 Implement and bind the test for Mode badge.
- [ ] T004 [US3] CITY-HUD-R003 Implement and bind the test for Stat bar panel.
- [ ] T005 [US4] CITY-HUD-R005 Implement and bind the test for Encoding legend panel.
- [ ] T006 [US6] CITY-HUD-R004 Implement and bind the test for First-visit tour overlay.
- [ ] T007 [US5] CITY-HUD-R007 Implement and bind the test for Caption panel.
- [ ] T008 [US8] CITY-HUD-R032 Implement and bind the test for The game fills the viewport and every panel overlays it.
- [ ] T009 [US7] CITY-HUD-R008 Implement and bind the test for The compass strip shows heading and cardinal marks.
- [ ] T010 [US7] CITY-HUD-R017 Implement and bind the test for The objective tracker shows text, progress and completion.
- [ ] T011 [US7] CITY-HUD-R009 Implement and bind the test for The compass marks the active objective by bearing.
- [ ] T012 [US7] CITY-HUD-R010 Implement and bind the test for The reticle shows aim state and hit feedback on foot.
- [ ] T013 [US7] CITY-HUD-R011 Implement and bind the test for An interaction prompt names the target and its key.
- [ ] T014 [US7] CITY-HUD-R012 Implement and bind the test for Vitals bars show health and stamina.
- [ ] T015 [US7] CITY-HUD-R013 Implement and bind the test for Damage feedback flashes the screen edge and points at the source.
- [ ] T016 [US7] CITY-HUD-R014 Implement and bind the test for The combat event feed lists recent kills.
- [ ] T017 [US7] CITY-HUD-R015.1 Implement and bind the test for The minimap renders a top-down tile around the player.
- [ ] T018 [US7] CITY-HUD-R015.2 Implement and bind the test for Entity icons show the player, citizens and vehicles with a filter.
- [ ] T019 [US7] CITY-HUD-R015.3 Implement and bind the test for Waypoints are placed, tracked and removed on the minimap.
- [ ] T020 [US7] CITY-HUD-R015.4 Implement and bind the test for The minimap rotates with the heading or stays north-up.
- [ ] T021 [US7] CITY-HUD-R015.5 Implement and bind the test for Wiring: the render loop drives the minimap.
- [ ] T022 [US7] CITY-HUD-R015.6 Implement and bind the test for Hot-path proof: the minimap follows the world.
- [ ] T023 [US7] CITY-HUD-R015 Prove the rollup through its child rows: The minimap shows the surroundings, entities and waypoints (rollup).
- [ ] T024 [US7] CITY-HUD-R016 Implement and bind the test for Notifications are typed, queued and timed.
- [ ] T025 [US7] CITY-HUD-R018 Implement and bind the test for Wanted stars show the crime level.
- [ ] T026 [US7] CITY-HUD-R019 Implement and bind the test for The ping indicator shows network quality.
- [ ] T027 [US7] CITY-HUD-R020 Implement and bind the test for The scoreboard overlay lists players and teams.
- [ ] T028 [US7] CITY-HUD-R021 Implement and bind the test for The chat panel shows messages by source.
- [ ] T029 [US7] CITY-HUD-R022 Implement and bind the test for Chat input, channels, history and filtering.
- [ ] T030 [US8] CITY-HUD-R033 Implement and bind the test for The overlay stack is an explicit machine.
- [ ] T031 [US8] CITY-HUD-R023 Implement and bind the test for The settings overlay saves, restores and previews.
- [ ] T032 [US8] CITY-HUD-R024 Implement and bind the test for Video settings set quality, render scale, distance and effects.
- [ ] T033 [US8] CITY-HUD-R025 Implement and bind the test for Audio settings drive the buses and the mute toggle.
- [ ] T034 [US8] CITY-HUD-R026 Implement and bind the test for Input settings tune sensitivity, dead zones and bindings.
- [ ] T035 [US8] CITY-HUD-R027 Implement and bind the test for The main menu overlays a live view of the world.
- [ ] T036 [US8] CITY-HUD-R028 Implement and bind the test for The pause overlay freezes the view without hiding it.
- [ ] T037 [US8] CITY-HUD-R029 Implement and bind the test for The loading overlay streams in over the world.
- [ ] T038 [US8] CITY-HUD-R030 Implement and bind the test for The incapacitated overlay offers respawn, load or quit.
- [ ] T039 [US8] CITY-HUD-R031 Implement and bind the test for The results overlay shows the outcome of a match or mission.
