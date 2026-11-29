# GAME-AI-DECISION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AI-DECISION-R001 | Unit | Exercise the behaviour of: Evaluate a decision. | The case passes and the game state matches the row. | `tests/game/ai-decision/types.test.ts::evaluate_a_decision` (planned) |
| T-1002 | GAME-AI-DECISION-R002 | Unit | Exercise the behaviour of: Choose best action. | The case passes and the game state matches the row. | `tests/game/ai-decision/make.test.ts::choose_best_action` (planned) |
| T-1003 | GAME-AI-DECISION-R003 | Unit | Exercise the behaviour of: Prioritize decisions. | The case passes and the game state matches the row. | `tests/game/ai-decision/agent.test.ts::prioritize_decisions` (planned) |
| T-1004 | GAME-AI-DECISION-R004 | Unit | Exercise the behaviour of: Add randomness. | The case passes and the game state matches the row. | `tests/game/ai-decision/random.test.ts::add_randomness` (planned) |
| T-1005 | GAME-AI-DECISION-R005 | Unit | Exercise the behaviour of: Override decision. | The case passes and the game state matches the row. | `tests/game/ai-decision/override.test.ts::override_decision` (planned) |
