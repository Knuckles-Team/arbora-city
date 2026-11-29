# GAME-AUDIO — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and the row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-AUDIO-R001 Create `src/game/audio/init.ts` with asset loading and buffer decoding.
- [ ] T002 [P] [US1] GAME-AUDIO-R002 Create `src/game/audio/ambient.ts` with loop playback.
- [ ] T003 [P] [US1] GAME-AUDIO-R003 Create `src/game/audio/effects.ts` with gunshot sound effect.
- [ ] T004 [P] [US1] GAME-AUDIO-R004 Create `src/game/audio/vehicle-sound.ts` with engine sound.
- [ ] T005 [P] [US1] GAME-AUDIO-R005 Create `src/game/audio/mute.ts` with mute toggle.
- [ ] T006 GAME-AUDIO-R001.1 Add missing asset error handling to `init.ts`.
- [ ] T007 GAME-AUDIO-R002.1 Add start time measurement to `ambient.ts`.
- [ ] T008 GAME-AUDIO-R005.1 Add mute response time measurement to `mute.ts`.
