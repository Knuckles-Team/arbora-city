# GAME-AI-WEAPON-SELECT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AI-WEAPON-SELECT-R001 | Unit | Exercise the behaviour of: Select best weapon. | The case passes and the game state matches the row. | `tests/game/ai-weapon-select/select.test.ts::select_best_weapon` (planned) |
| T-1002 | GAME-AI-WEAPON-SELECT-R002 | Unit | Exercise the behaviour of: Prefer weapon by range. | The case passes and the game state matches the row. | `tests/game/ai-weapon-select/range.test.ts::prefer_weapon_by_range` (planned) |
| T-1003 | GAME-AI-WEAPON-SELECT-R003 | Unit | Exercise the behaviour of: Switch weapons. | The case passes and the game state matches the row. | `tests/game/ai-weapon-select/switch.test.ts::switch_weapons` (planned) |
| T-1004 | GAME-AI-WEAPON-SELECT-R004 | Unit | Exercise the behaviour of: Pick up available weapon. | The case passes and the game state matches the row. | `tests/game/ai-weapon-select/pick.test.ts::pick_up_available_weapon` (planned) |
