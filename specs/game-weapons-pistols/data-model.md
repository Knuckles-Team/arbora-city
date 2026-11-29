# GAME-WEAPONS-PISTOLS — Data model

Types this spec's rows add or use, by the file that owns them.

- `SwitchResult` (interface) in `src/game/weapons/weapons/pistols/switch.ts`.
- `FireResult` (interface) in `src/game/weapons/weapons/pistols/fire.ts`.
- `ReloadResult` (interface) in `src/game/weapons/weapons/pistols/reload.ts`.
- Every record is plain data owned by `src/game/weapons/weapons/pistols/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
