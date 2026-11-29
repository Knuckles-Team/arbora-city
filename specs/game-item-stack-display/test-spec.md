# GAME-ITEMS-STACK-DISPLAY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-STACK-DISPLAY-R001 | Unit | Exercise the behaviour of: Display stack count. | The case passes and the game state matches the row. | `tests/game/item-stack-display/count.test.ts::display_stack_count` (planned) |
| T-1002 | GAME-ITEMS-STACK-DISPLAY-R002 | Unit | Exercise the behaviour of: Position stack number. | The case passes and the game state matches the row. | `tests/game/item-stack-display/position.test.ts::position_stack_number` (planned) |
| T-1003 | GAME-ITEMS-STACK-DISPLAY-R003 | Unit | Exercise the behaviour of: Warn stack overflow. | The case passes and the game state matches the row. | `tests/game/item-stack-display/warn.test.ts::warn_stack_overflow` (planned) |
