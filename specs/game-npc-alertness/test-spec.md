# GAME-NPC-ALERTNESS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-ALERTNESS-R001 | Unit | Exercise the behaviour of: Set calm state. | The case passes and the game state matches the row. | `tests/game/npc-alertness/calm.test.ts::set_calm_state` (planned) |
| T-1002 | GAME-NPC-ALERTNESS-R002 | Unit | Exercise the behaviour of: Set alert state. | The case passes and the game state matches the row. | `tests/game/npc-alertness/alert.test.ts::set_alert_state` (planned) |
| T-1003 | GAME-NPC-ALERTNESS-R003 | Unit | Exercise the behaviour of: Set suspicious state. | The case passes and the game state matches the row. | `tests/game/npc-alertness/suspicious.test.ts::set_suspicious_state` (planned) |
| T-1004 | GAME-NPC-ALERTNESS-R004 | Unit | Exercise the behaviour of: Transition calm to alert. | The case passes and the game state matches the row. | `tests/game/npc-alertness/trans-calms-alert.test.ts::transition_calm_to_alert` (planned) |
| T-1005 | GAME-NPC-ALERTNESS-R005 | Unit | Exercise the behaviour of: Return to calm. | The case passes and the game state matches the row. | `tests/game/npc-alertness/return.test.ts::return_to_calm` (planned) |
