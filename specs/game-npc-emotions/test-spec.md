# GAME-NPC-EMOTIONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-EMOTIONS-R001 | Unit | Exercise the behaviour of: Set NPC emotion. | The case passes and the game state matches the row. | `tests/game/npc-emotions/index.test.ts::set_npc_emotion` (planned) |
| T-1002 | GAME-NPC-EMOTIONS-R002 | Unit | Exercise the behaviour of: Play emotion animation. | The case passes and the game state matches the row. | `tests/game/npc-emotions/anim.test.ts::play_emotion_animation` (planned) |
| T-1003 | GAME-NPC-EMOTIONS-R003 | Unit | Exercise the behaviour of: Transition emotions. | The case passes and the game state matches the row. | `tests/game/npc-emotions/transition.test.ts::transition_emotions` (planned) |
| T-1004 | GAME-NPC-EMOTIONS-R004 | Unit | Exercise the behaviour of: Change behavior on emotion. | The case passes and the game state matches the row. | `tests/game/npc-emotions/behavior.test.ts::change_behavior_on_emotion` (planned) |
| T-1005 | GAME-NPC-EMOTIONS-R005 | Unit | Exercise the behaviour of: Display emotion indicator. | The case passes and the game state matches the row. | `tests/game/npc-emotions/indicator.test.ts::display_emotion_indicator` (planned) |
