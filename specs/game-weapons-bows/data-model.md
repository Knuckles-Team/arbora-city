# GAME-WEAPONS-BOWS — Data model

Types this spec's rows add or use, by the file that owns them.

- `SwitchResult` (interface) in `src/game/weapons/weapons/bows/switch.ts`.
- `FireResult` (interface) in `src/game/weapons/weapons/bows/fire.ts`.
- `ReloadResult` (interface) in `src/game/weapons/weapons/bows/reload.ts`.
- Every record is plain data owned by `src/game/weapons/weapons/bows/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
