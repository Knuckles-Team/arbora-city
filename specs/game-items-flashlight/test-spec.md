# GAME-ITEMS-FLASHLIGHT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-FLASHLIGHT-R001 | Unit | Exercise the behaviour of: Toggle flashlight. | The case passes and the game state matches the row. | `tests/game/items-flashlight/toggle.test.ts::toggle_flashlight` (planned) |
| T-1002 | GAME-ITEMS-FLASHLIGHT-R002 | Unit | Exercise the behaviour of: Add flashlight light. | The case passes and the game state matches the row. | `tests/game/items-flashlight/light.test.ts::add_flashlight_light` (planned) |
| T-1003 | GAME-ITEMS-FLASHLIGHT-R003 | Unit | Exercise the behaviour of: Drain flashlight battery. | The case passes and the game state matches the row. | `tests/game/items-flashlight/drain.test.ts::drain_flashlight_battery` (planned) |
| T-1004 | GAME-ITEMS-FLASHLIGHT-R004 | Unit | Exercise the behaviour of: Recharge flashlight. | The case passes and the game state matches the row. | `tests/game/items-flashlight/recharge.test.ts::recharge_flashlight` (planned) |
