# GAME-WEAPONS-HEADSHOT — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-WEAPONS-HEADSHOT-R001` | **Detect headshot hit.** The game detects a headshot hit on an NPC. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/detect.ts` (planned). Shape: `src/game/weapons/detect.ts` (planned); it exports one function for this row, `detect_headshot_hit`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-headshot/detect.test.ts::detect_headshot_hit` (planned, unit): the row holds when this case passes. |
| `GAME-WEAPONS-HEADSHOT-R002` | **Apply headshot multiplier.** The game applies a damage multiplier for headshot. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/multiplier.ts` (planned). Shape: `src/game/weapons/multiplier.ts` (planned); it exports one function for this row, `apply_headshot_multiplier`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-headshot/multiplier.test.ts::apply_headshot_multiplier` (planned, unit): the row holds when this case passes. |
| `GAME-WEAPONS-HEADSHOT-R003` | **Show headshot marker.** The game shows a headshot marker on the kill feed. Caller chain: `src/game/weapons/index.ts` -> `src/game/weapons/marker.ts` (planned). Shape: `src/game/weapons/marker.ts` (planned); it exports one function for this row, `show_headshot_marker`, and reuses the shared helpers in `src/game/weapons/` that exist when the owning change lands. Depends: none. | `tests/game/weapons-headshot/marker.test.ts::show_headshot_marker` (planned, unit): the row holds when this case passes. |
