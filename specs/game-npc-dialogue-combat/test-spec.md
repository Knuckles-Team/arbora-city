# GAME-NPC-DIALOGUE-COMBAT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-DIALOGUE-COMBAT-R001 | Unit | Exercise the behaviour of: Play combat alert. | The case passes and the game state matches the row. | `tests/game/npc-dialogue-combat/alert.test.ts::play_combat_alert` (planned) |
| T-1002 | GAME-NPC-DIALOGUE-COMBAT-R002 | Unit | Exercise the behaviour of: Play attack command. | The case passes and the game state matches the row. | `tests/game/npc-dialogue-combat/attack.test.ts::play_attack_command` (planned) |
| T-1003 | GAME-NPC-DIALOGUE-COMBAT-R003 | Unit | Exercise the behaviour of: Play retreat call. | The case passes and the game state matches the row. | `tests/game/npc-dialogue-combat/retreat.test.ts::play_retreat_call` (planned) |
| T-1004 | GAME-NPC-DIALOGUE-COMBAT-R004 | Unit | Exercise the behaviour of: Play combat banter. | The case passes and the game state matches the row. | `tests/game/npc-dialogue-combat/banter.test.ts::play_combat_banter` (planned) |
| T-1005 | GAME-NPC-DIALOGUE-COMBAT-R005 | Unit | Exercise the behaviour of: Play death cry. | The case passes and the game state matches the row. | `tests/game/npc-dialogue-combat/death.test.ts::play_death_cry` (planned) |
| T-1006 | GAME-NPC-DIALOGUE-COMBAT-R006 | Unit | Exercise the behaviour of: Random combat dialogue. | The case passes and the game state matches the row. | `tests/game/npc-dialogue-combat/random.test.ts::random_combat_dialogue` (planned) |
