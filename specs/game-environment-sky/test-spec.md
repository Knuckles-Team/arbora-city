# GAME-ENVIRONMENT-SKY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ENVIRONMENT-SKY-R001 | Unit | Exercise the behaviour of: Set skybox. | The case passes and the game state matches the row. | `tests/game/environment/sky.test.ts::Skybox should set skybox based on time` |
| T-1002 | GAME-ENVIRONMENT-SKY-R002 | Unit | Exercise the behaviour of: Change sky colors. | The case passes and the game state matches the row. | `tests/game/environment/sky.test.ts::Sky colors should return sky colors` |
| T-1003 | GAME-ENVIRONMENT-SKY-R003 | Unit | Exercise the behaviour of: Move sun position. | The case passes and the game state matches the row. | `tests/game/environment/sky.test.ts::Sun position should position sun during day` |
| T-1004 | GAME-ENVIRONMENT-SKY-R004 | Unit | Exercise the behaviour of: Render stars. | The case passes and the game state matches the row. | `tests/game/environment/sky.test.ts::Stars should render stars at night` |
| T-1005 | GAME-ENVIRONMENT-SKY-R005 | Unit | Exercise the behaviour of: Render clouds. | The case passes and the game state matches the row. | `tests/game/environment/sky.test.ts::Clouds should render clouds` |
