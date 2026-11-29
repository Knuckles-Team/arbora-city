# GAME-RENDERING-TONE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-TONE-R001 | Unit | Exercise the behaviour of: Select tone mapping type. | The case passes and the game state matches the row. | `tests/game/rendering-tone/test-001.test.ts::Tone mapping type should select Reinhard tone mapping` |
| T-1002 | GAME-RENDERING-TONE-R002 | Unit | Exercise the behaviour of: Adjust exposure. | The case passes and the game state matches the row. | `tests/game/rendering-tone/test-002.test.ts::Exposure should adjust exposure` |
| T-1003 | GAME-RENDERING-TONE-R003 | Unit | Exercise the behaviour of: Integrate HDR pipeline. | The case passes and the game state matches the row. | `tests/game/rendering-tone/test-003.test.ts::HDR pipeline should process HDR buffer` |
