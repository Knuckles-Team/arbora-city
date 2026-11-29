# GAME-AI-MISSION-PLAY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AI-MISSION-PLAY-R001 | Unit | Exercise the behaviour of: Assign mission to AI. | The case passes and the game state matches the row. | `tests/game/ai-mission-play/core.test.ts::assign_mission_to_ai` (planned) |
| T-1002 | GAME-AI-MISSION-PLAY-R002 | Unit | Exercise the behaviour of: Track mission progress. | The case passes and the game state matches the row. | `tests/game/ai-mission-play/core.test.ts::track_mission_progress` (planned) |
| T-1003 | GAME-AI-MISSION-PLAY-R003 | Unit | Exercise the behaviour of: Complete mission objective. | The case passes and the game state matches the row. | `tests/game/ai-mission-play/complete.test.ts::complete_mission_objective` (planned) |
| T-1004 | GAME-AI-MISSION-PLAY-R004 | Unit | Exercise the behaviour of: Navigate mission. | The case passes and the game state matches the row. | `tests/game/ai-mission-play/navigate.test.ts::navigate_mission` (planned) |
| T-1005 | GAME-AI-MISSION-PLAY-R005 | Unit | Exercise the behaviour of: Complete mission. | The case passes and the game state matches the row. | `tests/game/ai-mission-play/core.test.ts::complete_mission` (planned) |
