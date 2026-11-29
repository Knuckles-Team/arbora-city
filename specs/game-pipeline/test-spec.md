# GAME-PIPELINE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PIPELINE-R001 | Contract | Exercise the behaviour of: TypeScript compilation. | The case passes and the game state matches the row. | `build.test.ts::buildCompile` |
| T-1002 | GAME-PIPELINE-R002 | Contract | Exercise the behaviour of: JavaScript bundling. | The case passes and the game state matches the row. | `build.test.ts::buildBundle` |
| T-1003 | GAME-PIPELINE-R003 | Contract | Exercise the behaviour of: Asset copying. | The case passes and the game state matches the row. | `build.test.ts::buildAssets` |
| T-1004 | GAME-PIPELINE-R004 | Contract | Exercise the behaviour of: Index generation. | The case passes and the game state matches the row. | `build.test.ts::buildIndex` |
| T-1005 | GAME-PIPELINE-R005 | Contract | Exercise the behaviour of: Output path. | The case passes and the game state matches the row. | `build.test.ts::buildOutput` |
