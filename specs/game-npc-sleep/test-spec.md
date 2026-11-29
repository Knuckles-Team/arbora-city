# GAME-NPC-SLEEP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-SLEEP-R001 | Unit | Exercise the behaviour of: Assign a bedroom. | The case passes and the game state matches the row. | `tests/game/npc-sleep/assign.test.ts::assign_a_bedroom` (planned) |
| T-1002 | GAME-NPC-SLEEP-R002 | Unit | Exercise the behaviour of: Initiate sleep. | The case passes and the game state matches the row. | `tests/game/npc-sleep/sleep.test.ts::initiate_sleep` (planned) |
| T-1003 | GAME-NPC-SLEEP-R003 | Unit | Exercise the behaviour of: Sleep animation. | The case passes and the game state matches the row. | `tests/game/npc-sleep/animate.test.ts::sleep_animation` (planned) |
| T-1004 | GAME-NPC-SLEEP-R004 | Unit | Exercise the behaviour of: Wake NPC. | The case passes and the game state matches the row. | `tests/game/npc-sleep/wake.test.ts::wake_npc` (planned) |
| T-1005 | GAME-NPC-SLEEP-R005 | Unit | Exercise the behaviour of: Interrupt sleep. | The case passes and the game state matches the row. | `tests/game/npc-sleep/interrupt.test.ts::interrupt_sleep` (planned) |
| T-1006 | GAME-NPC-SLEEP-R006 | Unit | Exercise the behaviour of: Navigate to bed. | The case passes and the game state matches the row. | `tests/game/npc-sleep/navigate.test.ts::navigate_to_bed` (planned) |
