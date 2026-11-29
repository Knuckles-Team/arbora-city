# GAME-PROGRESSION-XP-REQ — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-PROGRESSION-XP-REQ-R001` | **Define XP requirement.** The game defines XP required to reach a level. Caller chain: `src/game/progression/index.ts` -> `src/game/progression/define.ts` (planned). Shape: `src/game/progression/define.ts` (planned); it exports one function for this row, `define_xp_requirement`, and reuses the shared helpers in `src/game/progression/` that exist when the owning change lands. Depends: none. | `tests/game/progression-xp-req/define.test.ts::define_xp_requirement` (planned, unit): the row holds when this case passes. |
| `GAME-PROGRESSION-XP-REQ-R002` | **Scale XP requirements.** The game scales XP requirements as levels increase. Caller chain: `src/game/progression/index.ts` -> `src/game/progression/scale.ts` (planned). Shape: `src/game/progression/scale.ts` (planned); it exports one function for this row, `scale_xp_requirements`, and reuses the shared helpers in `src/game/progression/` that exist when the owning change lands. Depends: none. | `tests/game/progression-xp-req/scale.test.ts::scale_xp_requirements` (planned, unit): the row holds when this case passes. |
| `GAME-PROGRESSION-XP-REQ-R003` | **Apply XP multiplier.** The game applies an XP bonus multiplier. Caller chain: `src/game/progression/index.ts` -> `src/game/progression/multiplier.ts` (planned). Shape: `src/game/progression/multiplier.ts` (planned); it exports one function for this row, `apply_xp_multiplier`, and reuses the shared helpers in `src/game/progression/` that exist when the owning change lands. Depends: none. | `tests/game/progression-xp-req/multiplier.test.ts::apply_xp_multiplier` (planned, unit): the row holds when this case passes. |
