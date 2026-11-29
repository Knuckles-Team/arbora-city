# GAME-PLATFORM — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | GAME-PLATFORM-R001 | Integration | Load the engine bootstrap module with all four module stubs. | All four modules report ready state. | `engine.test.ts::engineBootstrap` |
| T-002 | GAME-PLATFORM-R001.1 | Contract | Mock a module that never resolves its init promise. | The bootstrap throws a timeout error after five seconds. | `engine.test.ts::bootstrapTimeout` |
| T-003 | GAME-PLATFORM-R002 | Integration | Create the simulation worker and the message port. | The worker posts a message back to the main thread. | `threads.test.ts::threadSplit` |
| T-004 | GAME-PLATFORM-R002.1 | Contract | Send a message with ten numeric fields through the port. | Receive the same message with identical values. | `threads.test.ts::messageSerialization` |
| T-005 | GAME-PLATFORM-R003 | Integration | Create a renderer with a test scene containing one cube and one light. | The canvas shows a rendered frame with no errors. | `renderer.test.ts::renderTarget` |
| T-006 | GAME-PLATFORM-R003.1 | Contract | Run the render loop for one hundred frames. | The average frame interval is at most sixteen milliseconds. | `renderer.test.ts::framePacing` |
| T-007 | GAME-PLATFORM-R004 | Contract | Write a valid JSON config file and run the bootstrap. | The engine applies all config values to its state. | `engine.test.ts::configLoad` |
| T-008 | GAME-PLATFORM-R004.1 | Contract | Delete the config file before running the bootstrap. | The engine uses the default values from defaults.ts. | `engine.test.ts::configDefault` |
| T-009 | GAME-PLATFORM-R005 | Contract | Run the build script on the source directory. | The output directory contains `index.html` and `bundle.js`. | `pipeline.test.ts::buildScript` |
| T-010 | GAME-PLATFORM-R005.1 | Contract | Run the build script with an assets directory present. | The output directory contains all asset files. | `pipeline.test.ts::distPackage` |

## Negative and boundary cases

- T-002: Module init hangs for ten seconds (double the timeout). The bootstrap must still time out.
- T-008: Config file contains invalid JSON. The engine must use defaults.
- T-009: Source directory is empty. The build script must exit with a non-zero code.

## Quality and release proof

Run `npx vitest run` on the `tests/` directory before every commit. Run `pre-commit run --all-files` on the repo root.
