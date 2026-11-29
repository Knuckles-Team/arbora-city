# GAME-WEAPONS-RIFLES — Data model

Types this spec's rows add or use, by the file that owns them.

- `SwitchResult` (interface) in `src/game/weapons/weapons/rifles/switch.ts`.
- `FireResult` (interface) in `src/game/weapons/weapons/rifles/fire.ts`.
- `ReloadResult` (interface) in `src/game/weapons/weapons/rifles/reload.ts`.
- Every record is plain data owned by `src/game/weapons/weapons/rifles/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
