# GAME-WEAPONS-BREAKAGE — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-WEAPONS-BREAKAGE-R001` | **Trigger weapon breakage.** The game breaks a weapon at zero durability. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/trigger.ts` (planned). Shape: `src/game/weapons/trigger.ts` (planned); it exports one function for this row, `trigger_weapon_breakage`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-breakage/trigger.test.ts::trigger_weapon_breakage` (planned, unit): the row holds when this case passes. |
| `GAME-WEAPONS-BREAKAGE-R002` | **Replace broken weapon.** The game replaces the broken weapon in the player's inventory. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/replace.ts` (planned). Shape: `src/game/weapons/replace.ts` (planned); it exports one function for this row, `replace_broken_weapon`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-breakage/replace.test.ts::replace_broken_weapon` (planned, unit): the row holds when this case passes. |
| `GAME-WEAPONS-BREAKAGE-R003` | **Repair weapon.** The game repairs a weapon at a workbench. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/repair.ts` (planned). Shape: `src/game/weapons/repair.ts` (planned); it exports one function for this row, `repair_weapon`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-breakage/repair.test.ts::repair_weapon` (planned, unit): the row holds when this case passes. |
