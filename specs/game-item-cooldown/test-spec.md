# GAME-ITEMS-COOLDOWN — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-COOLDOWN-R001 | Unit | Exercise the behaviour of: Set item cooldown. | The case passes and the game state matches the row. | `tests/game/item-cooldown/set.test.ts::set_item_cooldown` (planned) |
| T-1002 | GAME-ITEMS-COOLDOWN-R002 | Unit | Exercise the behaviour of: Display cooldown timer. | The case passes and the game state matches the row. | `tests/game/item-cooldown/display.test.ts::display_cooldown_timer` (planned) |
| T-1003 | GAME-ITEMS-COOLDOWN-R003 | Unit | Exercise the behaviour of: Interrupt cooldown on damage. | The case passes and the game state matches the row. | `tests/game/item-cooldown/interrupt.test.ts::interrupt_cooldown_on_damage` (planned) |
