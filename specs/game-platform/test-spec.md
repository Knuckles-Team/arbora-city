# GAME-PLATFORM — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLATFORM-R001 | Contract | Exercise the behaviour of: Engine bootstrap. | The case passes and the game state matches the row. | `engine.test.ts::engineBootstrap` |
| T-1002 | GAME-PLATFORM-R001.1 | Contract | Exercise the behaviour of: Timeout handling. | The case passes and the game state matches the row. | `engine.test.ts::bootstrapTimeout` |
| T-1003 | GAME-PLATFORM-R002 | Contract | Exercise the behaviour of: Thread split. | The case passes and the game state matches the row. | `threads.test.ts::threadSplit` |
| T-1004 | GAME-PLATFORM-R002.1 | Contract | Exercise the behaviour of: Message serialization. | The case passes and the game state matches the row. | `threads.test.ts::messageSerialization` |
| T-1005 | GAME-PLATFORM-R003 | Contract | Exercise the behaviour of: Render target. | The case passes and the game state matches the row. | `renderer.test.ts::renderTarget` |
| T-1006 | GAME-PLATFORM-R003.1 | Contract | Exercise the behaviour of: Frame pacing. | The case passes and the game state matches the row. | `renderer.test.ts::framePacing` |
| T-1007 | GAME-PLATFORM-R004 | Contract | Exercise the behaviour of: Configuration file. | The case passes and the game state matches the row. | `engine.test.ts::configLoad` |
| T-1008 | GAME-PLATFORM-R004.1 | Contract | Exercise the behaviour of: Config defaults. | The case passes and the game state matches the row. | `engine.test.ts::configDefault` |
| T-1009 | GAME-PLATFORM-R005 | Contract | Exercise the behaviour of: Build script. | The case passes and the game state matches the row. | `pipeline.test.ts::buildScript` |
| T-1010 | GAME-PLATFORM-R005.1 | Contract | Exercise the behaviour of: Distribution package. | The case passes and the game state matches the row. | `pipeline.test.ts::distPackage` |
