# GAME-SAVE-AUTOBACKUP — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-SAVE-AUTOBACKUP-R001` | **Create auto backup.** The game creates a backup when the player saves. Caller chain: `src/game/save/index.ts` -> `src/game/save/autobackup/index.ts` -> `src/game/save/autobackup/create.ts` -> `createAutoBackup()`. Shape: `src/game/save/autobackup/create.ts` exports `createAutoBackup`, `getAutoBackups`, `countBackups`, `wouldExceedLimit`; it reuses `createBackup` from `src/game/persistence/backup.ts`. Depends: none. | `tests/game/save-autobackup/create.test.ts::create_auto_backup` (planned, unit): the row holds when this case passes. |
| `GAME-SAVE-AUTOBACKUP-R002` | **Schedule backup.** The game schedules periodic automatic backups. Caller chain: `src/game/save/index.ts` -> `src/game/save/autobackup/index.ts` -> `src/game/save/autobackup/schedule.ts` -> `getDefaultInterval()`. Shape: `src/game/save/autobackup/schedule.ts` exports `getDefaultInterval`, `getMaxBackups`, `registerSchedule`, `getSchedule`, `isScheduled`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/save-autobackup/schedule.test.ts::schedule_backup` (planned, unit): the row holds when this case passes. |
| `GAME-SAVE-AUTOBACKUP-R003` | **Enforce backup retention.** The game enforces a maximum number of backups. Caller chain: `src/game/save/index.ts` -> `src/game/save/autobackup/index.ts` -> `src/game/save/autobackup/retain.ts` -> `enforceRetention()`. Shape: `src/game/save/autobackup/retain.ts` exports `enforceRetention`, `removeBackup`, `registerBackup`, `enforceAllRetention`; it reuses `countBackups` from `src/game/save/autobackup/create.ts`. Depends: GAME-SAVE-AUTOBACKUP-R001, GAME-SAVE-AUTOBACKUP-R002. | `tests/game/save-autobackup/retain.test.ts::enforce_backup_retention` (planned, unit): the row holds when this case passes. |
