# GAME-WEAPONS-EMPTY-CLICK — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-WEAPONS-EMPTY-CLICK-R001` | **Detect empty magazine.** The game detects the magazine is empty. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/detect.ts` (planned). Shape: `src/game/weapons/detect.ts` (planned); it exports one function for this row, `detect_empty_magazine`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-empty-click/detect.test.ts::detect_empty_magazine` (planned, unit): the row holds when this case passes. |
| `GAME-WEAPONS-EMPTY-CLICK-R002` | **Play empty click sound.** The game plays a dry-fire sound. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/click.ts` (planned). Shape: `src/game/weapons/click.ts` (planned); it exports one function for this row, `play_empty_click_sound`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-empty-click/click.test.ts::play_empty_click_sound` (planned, unit): the row holds when this case passes. |
| `GAME-WEAPONS-EMPTY-CLICK-R003` | **Prevent empty fire.** The game prevents bullets from firing when empty. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/prevent.ts` (planned). Shape: `src/game/weapons/prevent.ts` (planned); it exports one function for this row, `prevent_empty_fire`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-empty-click/prevent.test.ts::prevent_empty_fire` (planned, unit): the row holds when this case passes. |
