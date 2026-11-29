# GAME-NPC-REPUTATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-REPUTATION-R001 | Unit | Exercise the behaviour of: Define a trust level. | The case passes and the game state matches the row. | `tests/game/npc-reputation/define.test.ts::define_a_trust_level` (planned) |
| T-1002 | GAME-NPC-REPUTATION-R002 | Unit | Exercise the behaviour of: Increase trust. | The case passes and the game state matches the row. | `tests/game/npc-reputation/increase.test.ts::increase_trust` (planned) |
| T-1003 | GAME-NPC-REPUTATION-R003 | Unit | Exercise the behaviour of: Decrease trust. | The case passes and the game state matches the row. | `tests/game/npc-reputation/decrease.test.ts::decrease_trust` (planned) |
| T-1004 | GAME-NPC-REPUTATION-R004 | Unit | Exercise the behaviour of: Query trust level. | The case passes and the game state matches the row. | `tests/game/npc-reputation/query.test.ts::query_trust_level` (planned) |
| T-1005 | GAME-NPC-REPUTATION-R005 | Unit | Exercise the behaviour of: Apply reputation effect. | The case passes and the game state matches the row. | `tests/game/npc-reputation/effect.test.ts::apply_reputation_effect` (planned) |
