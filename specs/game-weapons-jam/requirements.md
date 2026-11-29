# GAME-WEAPONS-JAM — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-WEAPONS-JAM-R001` | **Check for jam.** The game checks if a weapon has jammed. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/check.ts` (planned). Shape: `src/game/weapons/check.ts` (planned); it exports one function for this row, `check_for_jam`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-jam/check.test.ts::check_for_jam` (planned, unit): the row holds when this case passes. |
| `GAME-WEAPONS-JAM-R002` | **Enter jam state.** The game puts the weapon in a jammed state. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/jam.ts` (planned). Shape: `src/game/weapons/jam.ts` (planned); it exports one function for this row, `enter_jam_state`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-jam/jam.test.ts::enter_jam_state` (planned, unit): the row holds when this case passes. |
| `GAME-WEAPONS-JAM-R003` | **Clear weapon jam.** The game clears a jammed weapon. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/clear.ts` (planned). Shape: `src/game/weapons/clear.ts` (planned); it exports one function for this row, `clear_weapon_jam`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-jam/clear.test.ts::clear_weapon_jam` (planned, unit): the row holds when this case passes. |
| `GAME-WEAPONS-JAM-R004` | **Block fire when jammed.** The game prevents firing a jammed weapon. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/block.ts` (planned). Shape: `src/game/weapons/block.ts` (planned); it exports one function for this row, `block_fire_when_jammed`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-jam/block.test.ts::block_fire_when_jammed` (planned, unit): the row holds when this case passes. |
