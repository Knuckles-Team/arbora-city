# GAME-DEPLOY-AUTOMATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-AUTOMATION-R001 | Unit | Exercise the behaviour of: One-click server deploy. | The case passes and the game state matches the row. | `tests/game/deploy-automation/deploy.test.ts::one_click_server_deploy` (planned) |
| T-1002 | GAME-DEPLOY-AUTOMATION-R002 | Unit | Exercise the behaviour of: Build game server container. | The case passes and the game state matches the row. | `tests/game/deploy-automation/build.test.ts::build_game_server_container` (planned) |
| T-1003 | GAME-DEPLOY-AUTOMATION-R003 | Unit | Exercise the behaviour of: Push container to registry. | The case passes and the game state matches the row. | `tests/game/deploy-automation/index.test.ts::push_container_to_registry` (planned) |
| T-1004 | GAME-DEPLOY-AUTOMATION-R004 | Unit | Exercise the behaviour of: Provision server infrastructure. | The case passes and the game state matches the row. | `tests/game/deploy-automation/index.test.ts::provision_server_infrastructure` (planned) |
| T-1005 | GAME-DEPLOY-AUTOMATION-R005 | Unit | Exercise the behaviour of: Configure server settings. | The case passes and the game state matches the row. | `tests/game/deploy-automation/config.test.ts::configure_server_settings` (planned) |
| T-1006 | GAME-DEPLOY-AUTOMATION-R006 | Unit | Exercise the behaviour of: Deploy status tracking. | The case passes and the game state matches the row. | `tests/game/deploy-automation/index.test.ts::deploy_status_tracking` (planned) |
| T-1007 | GAME-DEPLOY-AUTOMATION-R007 | Unit | Exercise the behaviour of: Rollback a deployment. | The case passes and the game state matches the row. | `tests/game/deploy-automation/index.test.ts::rollback_a_deployment` (planned) |
| T-1008 | GAME-DEPLOY-AUTOMATION-R008 | Unit | Exercise the behaviour of: Deploy to multiple regions. | The case passes and the game state matches the row. | `tests/game/deploy-automation/index.test.ts::deploy_to_multiple_regions` (planned) |
| T-1009 | GAME-DEPLOY-AUTOMATION-R009 | Unit | Exercise the behaviour of: Deploy health check. | The case passes and the game state matches the row. | `tests/game/deploy-automation/healthcheck.test.ts::deploy_health_check` (planned) |
| T-1010 | GAME-DEPLOY-AUTOMATION-R010 | Unit | Exercise the behaviour of: Scale deploy count. | The case passes and the game state matches the row. | `tests/game/deploy-automation/healthcheck.test.ts::scale_deploy_count` (planned) |
