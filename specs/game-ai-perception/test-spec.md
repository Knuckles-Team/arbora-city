# GAME-AI-PERCEPTION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AI-PERCEPTION-R001 | Unit | Exercise the behaviour of: Detect player visually. | The case passes and the game state matches the row. | `tests/game/ai-perception/test-001.test.ts::T-1001: detectPlayerVisually should detect player within range and FOV` |
| T-1002 | GAME-AI-PERCEPTION-R002 | Unit | Exercise the behaviour of: Detect player auditorily. | The case passes and the game state matches the row. | `tests/game/ai-perception/test-002.test.ts::T-1002: detectPlayerAuditorily should detect sound within hearing radius` |
| T-1003 | GAME-AI-PERCEPTION-R003 | Unit | Exercise the behaviour of: Set perception range. | The case passes and the game state matches the row. | `tests/game/ai-perception/test-003.test.ts::T-1003: setPerceptionRange should clamp visual range to valid bounds` |
| T-1004 | GAME-AI-PERCEPTION-R004 | Unit | Exercise the behaviour of: Line of sight check. | The case passes and the game state matches the row. | `tests/game/ai-perception/test-004.test.ts::T-1004: checkLineOfSight should allow when obstacle is off the line` |
| T-1005 | GAME-AI-PERCEPTION-R005 | Unit | Exercise the behaviour of: Fog of war for AI. | The case passes and the game state matches the row. | `tests/game/ai-perception/test-005.test.ts::T-1005: getDiscoveredAreas / getVisibleAreas should filter discovered areas` |
