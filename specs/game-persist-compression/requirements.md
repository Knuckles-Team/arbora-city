# GAME-PERSISTENCE-COMPRESSION — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-PERSISTENCE-COMPRESSION-R001` | **Compress save data.** The game compresses save data before writing. Caller chain: `src/game/persist/index.ts` -> `src/game/persist/compression/index.ts` -> `src/game/persist/compression/compress.ts` -> `compress()`. Shape: `src/game/persist/compression/compress.ts` exports `compress`, `compressData`; it reuses `getCompressionLevel` from `src/game/persist/compression/level.ts`. Depends: none. | `tests/game/persist-compression/compress.test.ts::compress_save_data` (planned, unit): the row holds when this case passes. |
| `GAME-PERSISTENCE-COMPRESSION-R002` | **Set compression level.** The game sets the compression level. Caller chain: `src/game/persist/index.ts` -> `src/game/persist/compression/level.ts` -> `setCompressionLevel()`. Shape: `src/game/persist/compression/level.ts` exports `setCompressionLevel`, `getCompressionLevel`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/persist-compression/level.test.ts::set_compression_level` (planned, unit): the row holds when this case passes. |
| `GAME-PERSISTENCE-COMPRESSION-R003` | **Decompress save data.** The game decompresses save data when reading. Caller chain: `src/game/persist/index.ts` -> `src/game/persist/compression/index.ts` -> `src/game/persist/compression/decompress.ts` -> `decompress()`. Shape: `src/game/persist/compression/decompress.ts` exports `decompress`, `decompressData`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/persist-compression/decompress.test.ts::decompress_save_data` (planned, unit): the row holds when this case passes. |
