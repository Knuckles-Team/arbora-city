# GAME-DEPLOY-CLOUD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-CLOUD-R001 | Unit | Exercise the behaviour of: Connect to a cloud provider. | The case passes and the game state matches the row. | `tests/game/deploy-cloud/connect.test.ts::connect_to_a_cloud_provider` (planned) |
| T-1002 | GAME-DEPLOY-CLOUD-R002 | Unit | Exercise the behaviour of: Create a cloud instance. | The case passes and the game state matches the row. | `tests/game/deploy-cloud/create.test.ts::create_a_cloud_instance` (planned) |
| T-1003 | GAME-DEPLOY-CLOUD-R003 | Unit | Exercise the behaviour of: Install game server. | The case passes and the game state matches the row. | `tests/game/deploy-cloud/index.test.ts::install_game_server` (planned) |
| T-1004 | GAME-DEPLOY-CLOUD-R004 | Unit | Exercise the behaviour of: Auto-scale cloud instances. | The case passes and the game state matches the row. | `tests/game/deploy-cloud/autoscale.test.ts::auto_scale_cloud_instances` (planned) |
| T-1005 | GAME-DEPLOY-CLOUD-R005 | Unit | Exercise the behaviour of: Destroy cloud instance. | The case passes and the game state matches the row. | `tests/game/deploy-cloud/destroy.test.ts::destroy_cloud_instance` (planned) |
| T-1006 | GAME-DEPLOY-CLOUD-R006 | Unit | Exercise the behaviour of: Monitor cloud costs. | The case passes and the game state matches the row. | `tests/game/deploy-cloud/costs.test.ts::monitor_cloud_costs` (planned) |
| T-1007 | GAME-DEPLOY-CLOUD-R007 | Unit | Exercise the behaviour of: Cloud region selection. | The case passes and the game state matches the row. | `tests/game/deploy-cloud/index.test.ts::cloud_region_selection` (planned) |
| T-1008 | GAME-DEPLOY-CLOUD-R008 | Unit | Exercise the behaviour of: Cloud health monitoring. | The case passes and the game state matches the row. | `tests/game/deploy-cloud/index.test.ts::cloud_health_monitoring` (planned) |
