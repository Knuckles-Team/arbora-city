# GAME-BUILDING-MIRROR — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-BUILDING-MIRROR-R001` | **Mirror horizontally.** The system mirrors a piece across the vertical axis. Caller chain: `src/game/building/mirror/index.ts` -> `src/game/building/mirror/mirror-horizontally.ts` (planned). Shape: `src/game/building/mirror/mirror-horizontally.ts` (planned); it exports one function for this row, `mirror_horizontally`, and reuses the shared helpers in `src/game/building/mirror/` that exist when the owning change lands. Depends: none. | `tests/game/building-mirror/mirror-horizontally.test.ts::mirror_horizontally` (planned, unit): the row holds when this case passes. |
| `GAME-BUILDING-MIRROR-R002` | **Mirror vertically.** The system mirrors a piece across the horizontal axis. Caller chain: `src/game/building/mirror/index.ts` -> `src/game/building/mirror/mirror-vertically.ts` (planned). Shape: `src/game/building/mirror/mirror-vertically.ts` (planned); it exports one function for this row, `mirror_vertically`, and reuses the shared helpers in `src/game/building/mirror/` that exist when the owning change lands. Depends: none. | `tests/game/building-mirror/mirror-vertically.test.ts::mirror_vertically` (planned, unit): the row holds when this case passes. |
| `GAME-BUILDING-MIRROR-R003` | **Mirror selection.** The system mirrors a selection of pieces. Caller chain: `src/game/building/mirror/index.ts` -> `src/game/building/mirror/mirror-selection.ts` (planned). Shape: `src/game/building/mirror/mirror-selection.ts` (planned); it exports one function for this row, `mirror_selection`, and reuses the shared helpers in `src/game/building/mirror/` that exist when the owning change lands. Depends: none. | `tests/game/building-mirror/mirror-selection.test.ts::mirror_selection` (planned, unit): the row holds when this case passes. |
