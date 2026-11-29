# GAME-DEPLOY-TEMPLATES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-TEMPLATES-R001 | Unit | Exercise the behaviour of: Define a server template. | The case passes and the game state matches the row. | `tests/game/deploy-templates/define.test.ts::define_a_server_template` (planned) |
| T-1002 | GAME-DEPLOY-TEMPLATES-R002 | Unit | Exercise the behaviour of: Select a template for deploy. | The case passes and the game state matches the row. | `tests/game/deploy-templates/index.test.ts::select_a_template_for_deploy` (planned) |
| T-1003 | GAME-DEPLOY-TEMPLATES-R003 | Unit | Exercise the behaviour of: Customize a template. | The case passes and the game state matches the row. | `tests/game/deploy-templates/customize.test.ts::customize_a_template` (planned) |
| T-1004 | GAME-DEPLOY-TEMPLATES-R004 | Unit | Exercise the behaviour of: Deploy from template. | The case passes and the game state matches the row. | `tests/game/deploy-templates/deploy.test.ts::deploy_from_template` (planned) |
| T-1005 | GAME-DEPLOY-TEMPLATES-R005 | Unit | Exercise the behaviour of: Duplicate a template. | The case passes and the game state matches the row. | `tests/game/deploy-templates/duplicate.test.ts::duplicate_a_template` (planned) |
| T-1006 | GAME-DEPLOY-TEMPLATES-R006 | Unit | Exercise the behaviour of: Delete a template. | The case passes and the game state matches the row. | `tests/game/deploy-templates/delete.test.ts::delete_a_template` (planned) |
