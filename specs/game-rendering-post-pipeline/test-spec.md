# GAME-RENDERING-POSTPIPELINE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-POSTPIPELINE-R001 | Unit | Exercise the behaviour of: Define pipeline order. | The case passes and the game state matches the row. | `tests/game/rendering-post-pipeline/test-001.test.ts::Pipeline order should define pipeline order` |
| T-1002 | GAME-RENDERING-POSTPIPELINE-R002 | Unit | Exercise the behaviour of: Configure pipeline effects. | The case passes and the game state matches the row. | `tests/game/rendering-post-pipeline/test-002.test.ts::Pipeline configuration should configure an effect` |
| T-1003 | GAME-RENDERING-POSTPIPELINE-R003 | Unit | Exercise the behaviour of: Toggle pipeline. | The case passes and the game state matches the row. | `tests/game/rendering-post-pipeline/test-003.test.ts::Pipeline toggle should toggle pipeline on and off` |
| T-1004 | GAME-RENDERING-POSTPIPELINE-R004 | Unit | Exercise the behaviour of: Render pipeline. | The case passes and the game state matches the row. | `tests/game/rendering-post-pipeline/test-004.test.ts::Pipeline rendering should render the pipeline` |
