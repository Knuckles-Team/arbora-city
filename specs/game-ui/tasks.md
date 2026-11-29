# GAME-UI — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and the row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-UI-R001 Create `src/game/ui/menu/main-menu.ts` with start and settings buttons.
- [ ] T002 [P] [US1] GAME-UI-R002 Create `src/game/ui/hud/stars.ts` with wanted star rendering.
- [ ] T003 [P] [US1] GAME-UI-R003 Create `src/game/ui/minimap/map.ts` with minimap rendering.
- [ ] T004 [P] [US1] GAME-UI-R004 Create `src/game/ui/missions/text.ts` with mission text overlay.
- [ ] T005 [P] [US1] GAME-UI-R005 Create `src/game/ui/settings/panel.ts` with volume slider and mute toggle.
- [ ] T006 GAME-UI-R001.1 Add render time measurement to `main-menu.ts`.
- [ ] T007 GAME-UI-R002.1 Add event-driven star update to `stars.ts`.
- [ ] T008 GAME-UI-R005.1 Add volume slider handler to `panel.ts`.
