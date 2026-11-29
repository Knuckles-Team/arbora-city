# GAME-DIALOGUE-REACTIONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DIALOGUE-REACTIONS-R001 | Unit | Exercise the behaviour of: Track NPC mood. | The case passes and the game state matches the row. | `tests/game/dialogue-reactions/mood.test.ts::track_npc_mood` (planned) |
| T-1002 | GAME-DIALOGUE-REACTIONS-R002 | Unit | Exercise the behaviour of: Select a reaction. | The case passes and the game state matches the row. | `tests/game/dialogue-reactions/select.test.ts::select_a_reaction` (planned) |
| T-1003 | GAME-DIALOGUE-REACTIONS-R003 | Unit | Exercise the behaviour of: Modify NPC mood. | The case passes and the game state matches the row. | `tests/game/dialogue-reactions/modify.test.ts::modify_npc_mood` (planned) |
| T-1004 | GAME-DIALOGUE-REACTIONS-R004 | Unit | Exercise the behaviour of: Show reaction text. | The case passes and the game state matches the row. | `tests/game/dialogue-reactions/display.test.ts::show_reaction_text` (planned) |
| T-1005 | GAME-DIALOGUE-REACTIONS-R005 | Unit | Exercise the behaviour of: Play reaction animation. | The case passes and the game state matches the row. | `tests/game/dialogue-reactions/animation.test.ts::play_reaction_animation` (planned) |
| T-1006 | GAME-DIALOGUE-REACTIONS-R006 | Unit | Exercise the behaviour of: Play reaction sound. | The case passes and the game state matches the row. | `tests/game/dialogue-reactions/sound.test.ts::play_reaction_sound` (planned) |
| T-1007 | GAME-DIALOGUE-REACTIONS-R007 | Unit | Exercise the behaviour of: Mood decay. | The case passes and the game state matches the row. | `tests/game/dialogue-reactions/decay.test.ts::mood_decay` (planned) |
| T-1008 | GAME-DIALOGUE-REACTIONS-R008 | Unit | Exercise the behaviour of: Mood-based dialogue. | The case passes and the game state matches the row. | `tests/game/dialogue-reactions/mood-dialogue.test.ts::mood_based_dialogue` (planned) |
