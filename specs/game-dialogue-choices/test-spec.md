# GAME-DIALOGUE-CHOICES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DIALOGUE-CHOICES-R001 | Unit | Exercise the behaviour of: Define a dialogue choice. | The case passes and the game state matches the row. | `tests/game/dialogue-choices/define.test.ts::define_a_dialogue_choice` (planned) |
| T-1002 | GAME-DIALOGUE-CHOICES-R002 | Unit | Exercise the behaviour of: Show available choices. | The case passes and the game state matches the row. | `tests/game/dialogue-choices/show.test.ts::show_available_choices` (planned) |
| T-1003 | GAME-DIALOGUE-CHOICES-R003 | Unit | Exercise the behaviour of: Evaluate choice conditions. | The case passes and the game state matches the row. | `tests/game/dialogue-choices/evaluate.test.ts::evaluate_choice_conditions` (planned) |
| T-1004 | GAME-DIALOGUE-CHOICES-R004 | Unit | Exercise the behaviour of: Execute choice consequences. | The case passes and the game state matches the row. | `tests/game/dialogue-choices/execute.test.ts::execute_choice_consequences` (planned) |
| T-1005 | GAME-DIALOGUE-CHOICES-R005 | Unit | Exercise the behaviour of: Choice type handling. | The case passes and the game state matches the row. | `tests/game/dialogue-choices/types.test.ts::choice_type_handling` (planned) |
| T-1006 | GAME-DIALOGUE-CHOICES-R006 | Unit | Exercise the behaviour of: Choice rarity. | The case passes and the game state matches the row. | `tests/game/dialogue-choices/rarity.test.ts::choice_rarity` (planned) |
| T-1007 | GAME-DIALOGUE-CHOICES-R007 | Unit | Exercise the behaviour of: Disable used choices. | The case passes and the game state matches the row. | `tests/game/dialogue-choices/disable.test.ts::disable_used_choices` (planned) |
| T-1008 | GAME-DIALOGUE-CHOICES-R008 | Unit | Exercise the behaviour of: Contextual choices. | The case passes and the game state matches the row. | `tests/game/dialogue-choices/contextual.test.ts::contextual_choices` (planned) |
