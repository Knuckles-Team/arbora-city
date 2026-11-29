# GAME-NPC-DIALOGUE-AMBIENT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-DIALOGUE-AMBIENT-R001 | Unit | Exercise the behaviour of: Define ambient dialogue. | The case passes and the game state matches the row. | `tests/game/npc-dialogue-ambient/define.test.ts::define_ambient_dialogue` (planned) |
| T-1002 | GAME-NPC-DIALOGUE-AMBIENT-R002 | Unit | Exercise the behaviour of: Play ambient chatter. | The case passes and the game state matches the row. | `tests/game/npc-dialogue-ambient/play.test.ts::play_ambient_chatter` (planned) |
| T-1003 | GAME-NPC-DIALOGUE-AMBIENT-R003 | Unit | Exercise the behaviour of: Nearby conversation. | The case passes and the game state matches the row. | `tests/game/npc-dialogue-ambient/nearby.test.ts::nearby_conversation` (planned) |
| T-1004 | GAME-NPC-DIALOGUE-AMBIENT-R004 | Unit | Exercise the behaviour of: Random dialogue selection. | The case passes and the game state matches the row. | `tests/game/npc-dialogue-ambient/random.test.ts::random_dialogue_selection` (planned) |
| T-1005 | GAME-NPC-DIALOGUE-AMBIENT-R005 | Unit | Exercise the behaviour of: Dialogue cooldown. | The case passes and the game state matches the row. | `tests/game/npc-dialogue-ambient/cooldown.test.ts::dialogue_cooldown` (planned) |
