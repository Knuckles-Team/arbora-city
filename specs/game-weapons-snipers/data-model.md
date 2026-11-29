# GAME-WEAPONS-SNIPERS — Data model

Types this spec's rows add or use, by the file that owns them.

- `SwitchResult` (interface) in `src/game/weapons/weapons/snipers/switch.ts`.
- `FireResult` (interface) in `src/game/weapons/weapons/snipers/fire.ts`.
- `ReloadResult` (interface) in `src/game/weapons/weapons/snipers/reload.ts`.
- `ScopeResult` (interface) in `src/game/weapons/weapons/snipers/scope.ts`.
- `BoltResult` (interface) in `src/game/weapons/weapons/snipers/bolt.ts`.
- `BulletDropResult` (interface) in `src/game/weapons/weapons/snipers/ballistics.ts`.
- Every record is plain data owned by `src/game/weapons/weapons/snipers/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
