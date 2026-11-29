# GAME-AUDIO-ROUTING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUDIO-ROUTING-R001 | Unit | Exercise the behaviour of: Define audio groups. | The case passes and the game state matches the row. | `tests/game/audio-routing/test-001.test.ts::T-1001: initAudioGroups should initialize built-in groups` |
| T-1002 | GAME-AUDIO-ROUTING-R002 | Unit | Exercise the behaviour of: Route sound to group. | The case passes and the game state matches the row. | `tests/game/audio-routing/test-002.test.ts::T-1002: routeSound should return error for unknown group` |
| T-1003 | GAME-AUDIO-ROUTING-R003 | Unit | Exercise the behaviour of: Set group priority. | The case passes and the game state matches the row. | `tests/game/audio-routing/test-003.test.ts::T-1003: setGroupPriority should set priority for existing group` |
