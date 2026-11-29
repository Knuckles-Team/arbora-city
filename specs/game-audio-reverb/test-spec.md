# GAME-AUDIO-REVERB — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUDIO-REVERB-R001 | Unit | Exercise the behaviour of: Define reverb types. | The case passes and the game state matches the row. | `tests/game/audio-reverb/test-001.test.ts::T-1001: initReverbTypes should initialize built-in reverb types` |
| T-1002 | GAME-AUDIO-REVERB-R002 | Unit | Exercise the behaviour of: Apply reverb to sound. | The case passes and the game state matches the row. | `tests/game/audio-reverb/test-002.test.ts::T-1002: applyReverb should return error for unknown reverb type` |
| T-1003 | GAME-AUDIO-REVERB-R003 | Unit | Exercise the behaviour of: Adjust reverb decay. | The case passes and the game state matches the row. | `tests/game/audio-reverb/test-003.test.ts::T-1003: adjustDecay should return error for unknown source` |
| T-1004 | GAME-AUDIO-REVERB-R004 | Unit | Exercise the behaviour of: Adjust reverb pre-delay. | The case passes and the game state matches the row. | `tests/game/audio-reverb/test-004.test.ts::T-1004: adjustPreDelay should return error for unknown source` |
| T-1005 | GAME-AUDIO-REVERB-R005 | Unit | Exercise the behaviour of: Create reverb zone. | The case passes and the game state matches the row. | `tests/game/audio-reverb/test-005.test.ts::T-1005: createZone should create a reverb zone` |
| T-1006 | GAME-AUDIO-REVERB-R006 | Unit | Exercise the behaviour of: Transition reverb. | The case passes and the game state matches the row. | `tests/game/audio-reverb/test-006.test.ts::T-1006: tickTransition should return 0 when no transition active` |
