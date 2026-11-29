# GAME-PERSISTENCE-COMPRESSION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PERSISTENCE-COMPRESSION-R001 | Unit | Exercise the behaviour of: Compress save data. | The case passes and the game state matches the row. | `tests/game/persist-compression/compress.test.ts::compress_save_data` (planned) |
| T-1002 | GAME-PERSISTENCE-COMPRESSION-R002 | Unit | Exercise the behaviour of: Set compression level. | The case passes and the game state matches the row. | `tests/game/persist-compression/level.test.ts::set_compression_level` (planned) |
| T-1003 | GAME-PERSISTENCE-COMPRESSION-R003 | Unit | Exercise the behaviour of: Decompress save data. | The case passes and the game state matches the row. | `tests/game/persist-compression/decompress.test.ts::decompress_save_data` (planned) |
