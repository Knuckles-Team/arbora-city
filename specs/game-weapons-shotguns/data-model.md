# GAME-WEAPONS-SHOTGUNS — Data model

Types this spec's rows add or use, by the file that owns them.

- `SwitchResult` (interface) in `src/game/weapons/weapons/shotguns/switch.ts`.
- `PelletHit` (interface) in `src/game/weapons/weapons/shotguns/fire.ts`.
- `FireResult` (interface) in `src/game/weapons/weapons/shotguns/fire.ts`.
- `ReloadResult` (interface) in `src/game/weapons/weapons/shotguns/reload.ts`.
- `PumpResult` (interface) in `src/game/weapons/weapons/shotguns/pump.ts`.
- Every record is plain data owned by `src/game/weapons/weapons/shotguns/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
