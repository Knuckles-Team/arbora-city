# GAME-PROGRESSION-RANK-DISPLAY — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-PROGRESSION-RANK-DISPLAY-R001` | **Render rank badge.** The game renders the player's rank badge. Caller chain: `src/game/progression/index.ts` -> `src/game/progression/badge.ts` (planned). Shape: `src/game/progression/badge.ts` (planned); it exports one function for this row, `render_rank_badge`, and reuses the shared helpers in `src/game/progression/` that exist when the owning change lands. Depends: none. | `tests/game/progression-rank-display/badge.test.ts::render_rank_badge` (planned, unit): the row holds when this case passes. |
| `GAME-PROGRESSION-RANK-DISPLAY-R002` | **Show rank progress.** The game shows the progress bar to next rank. Caller chain: `src/game/progression/index.ts` -> `src/game/progression/progress.ts` (planned). Shape: `src/game/progression/progress.ts` (planned); it exports one function for this row, `show_rank_progress`, and reuses the shared helpers in `src/game/progression/` that exist when the owning change lands. Depends: none. | `tests/game/progression-rank-display/progress.test.ts::show_rank_progress` (planned, unit): the row holds when this case passes. |
| `GAME-PROGRESSION-RANK-DISPLAY-R003` | **Display rank name.** The game displays the player's rank name. Caller chain: `src/game/progression/index.ts` -> `src/game/progression/name.ts` (planned). Shape: `src/game/progression/name.ts` (planned); it exports one function for this row, `display_rank_name`, and reuses the shared helpers in `src/game/progression/` that exist when the owning change lands. Depends: none. | `tests/game/progression-rank-display/name.test.ts::display_rank_name` (planned, unit): the row holds when this case passes. |
