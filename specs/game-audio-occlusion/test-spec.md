# GAME-AUDIO-OCCLUSION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUDIO-OCCLUSION-R001 | Unit | Exercise the behaviour of: Detect occlusion. | The case passes and the game state matches the row. | `tests/game/audio-occlusion/test-001.test.ts::T-1001: detectOcclusion should detect occlusion when surface is present` |
| T-1002 | GAME-AUDIO-OCCLUSION-R002 | Unit | Exercise the behaviour of: Apply occlusion attenuation. | The case passes and the game state matches the row. | `tests/game/audio-occlusion/attenuate.test.ts::apply_occlusion_attenuation` (planned) |
| T-1003 | GAME-AUDIO-OCCLUSION-R003 | Integration | Exercise the behaviour of: Apply occlusion muffling. | The case passes and the game state matches the row. | `tests/game/audio-occlusion/test-003.test.ts::T-1003: applyMuffle should return ok true with occlusion (muffling applied)` |
