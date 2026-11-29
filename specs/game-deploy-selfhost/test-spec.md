# GAME-DEPLOY-SELFHOST — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-SELFHOST-R001 | Unit | Exercise the behaviour of: Generate a Docker Compose file. | The case passes and the game state matches the row. | `tests/game/deploy-selfhost/compose.test.ts::generate_a_docker_compose_file` (planned) |
| T-1002 | GAME-DEPLOY-SELFHOST-R002 | Unit | Exercise the behaviour of: Deploy a self-hosted server. | The case passes and the game state matches the row. | `tests/game/deploy-selfhost/index.test.ts::deploy_a_self_hosted_server` (planned) |
| T-1003 | GAME-DEPLOY-SELFHOST-R003 | Unit | Exercise the behaviour of: Stop a self-hosted server. | The case passes and the game state matches the row. | `tests/game/deploy-selfhost/index.test.ts::stop_a_self_hosted_server` (planned) |
| T-1004 | GAME-DEPLOY-SELFHOST-R004 | Unit | Exercise the behaviour of: Update a self-hosted server. | The case passes and the game state matches the row. | `tests/game/deploy-selfhost/index.test.ts::update_a_self_hosted_server` (planned) |
| T-1005 | GAME-DEPLOY-SELFHOST-R005 | Unit | Exercise the behaviour of: Configure a self-hosted server. | The case passes and the game state matches the row. | `tests/game/deploy-selfhost/config.test.ts::configure_a_self_hosted_server` (planned) |
| T-1006 | GAME-DEPLOY-SELFHOST-R006 | Unit | Exercise the behaviour of: Self-host health check. | The case passes and the game state matches the row. | `tests/game/deploy-selfhost/health.test.ts::self_host_health_check` (planned) |
| T-1007 | GAME-DEPLOY-SELFHOST-R007 | Unit | Exercise the behaviour of: Self-host log viewer. | The case passes and the game state matches the row. | `tests/game/deploy-selfhost/index.test.ts::self_host_log_viewer` (planned) |
| T-1008 | GAME-DEPLOY-SELFHOST-R008 | Unit | Exercise the behaviour of: Self-host backup. | The case passes and the game state matches the row. | `tests/game/deploy-selfhost/backup.test.ts::self_host_backup` (planned) |
