# GAME-FLEE-AI — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-FLEE-AI-R001 | Unit | Exercise the behaviour of: Detect a threat. | The case passes and the game state matches the row. | `tests/game/flee-ai/detect.test.ts::detect_a_threat` (planned) |
| T-1002 | GAME-FLEE-AI-R002 | Unit | Exercise the behaviour of: Enter flee state. | The case passes and the game state matches the row. | `tests/game/flee-ai/flee.test.ts::enter_flee_state` (planned) |
| T-1003 | GAME-FLEE-AI-R003 | Unit | Exercise the behaviour of: Calculate escape path. | The case passes and the game state matches the row. | `tests/game/flee-ai/escape.test.ts::calculate_escape_path` (planned) |
| T-1004 | GAME-FLEE-AI-R004 | Unit | Exercise the behaviour of: Execute flee movement. | The case passes and the game state matches the row. | `tests/game/flee-ai/move.test.ts::execute_flee_movement` (planned) |
| T-1005 | GAME-FLEE-AI-R005 | Unit | Exercise the behaviour of: Exit flee state. | The case passes and the game state matches the row. | `tests/game/flee-ai/exit.test.ts::exit_flee_state` (planned) |
| T-1006 | GAME-FLEE-AI-R006 | Unit | Exercise the behaviour of: React to violence. | The case passes and the game state matches the row. | `tests/game/flee-ai/react.test.ts::react_to_violence` (planned) |
| T-1007 | GAME-FLEE-AI-R007 | Unit | Exercise the behaviour of: React to law enforcement. | The case passes and the game state matches the row. | `tests/game/flee-ai/law.test.ts::react_to_law_enforcement` (planned) |
| T-1008 | GAME-FLEE-AI-R008 | Unit | Exercise the behaviour of: Recover from panic. | The case passes and the game state matches the row. | `tests/game/flee-ai/recover.test.ts::recover_from_panic` (planned) |
