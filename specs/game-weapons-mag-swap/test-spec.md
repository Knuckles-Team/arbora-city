# GAME-WEAPONS-MAG-SWAP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-MAG-SWAP-R001 | Unit | Exercise the behaviour of: Start magazine swap. | The case passes and the game state matches the row. | `tests/game/weapons-mag-swap/start.test.ts::start_magazine_swap` (planned) |
| T-1002 | GAME-WEAPONS-MAG-SWAP-R002 | Unit | Exercise the behaviour of: Show swap progress. | The case passes and the game state matches the row. | `tests/game/weapons-mag-swap/progress.test.ts::show_swap_progress` (planned) |
| T-1003 | GAME-WEAPONS-MAG-SWAP-R003 | Unit | Exercise the behaviour of: Interrupt swap. | The case passes and the game state matches the row. | `tests/game/weapons-mag-swap/interrupt.test.ts::interrupt_swap` (planned) |
| T-1004 | GAME-WEAPONS-MAG-SWAP-R004 | Unit | Exercise the behaviour of: Complete magazine swap. | The case passes and the game state matches the row. | `tests/game/weapons-mag-swap/complete.test.ts::complete_magazine_swap` (planned) |
