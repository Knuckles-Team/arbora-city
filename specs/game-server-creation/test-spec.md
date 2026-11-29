# GAME-SERVER-CREATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-CREATION-R001 | Unit | Exercise the behaviour of: Display creation wizard. | The case passes and the game state matches the row. | `tests/game/server-creation/wizard.test.ts::display_creation_wizard` (planned) |
| T-1002 | GAME-SERVER-CREATION-R002 | Unit | Exercise the behaviour of: Show server templates. | The case passes and the game state matches the row. | `tests/game/server-creation/templates.test.ts::show_server_templates` (planned) |
| T-1003 | GAME-SERVER-CREATION-R003 | Unit | Exercise the behaviour of: Configure a template. | The case passes and the game state matches the row. | `tests/game/server-creation/config-form.test.ts::configure_a_template` (planned) |
| T-1004 | GAME-SERVER-CREATION-R004 | Unit | Exercise the behaviour of: Deploy a server. | The case passes and the game state matches the row. | `tests/game/server-creation/deploy.test.ts::deploy_a_server` (planned) |
| T-1005 | GAME-SERVER-CREATION-R005 | Unit | Exercise the behaviour of: Save server presets. | The case passes and the game state matches the row. | `tests/game/server-creation/config-form.test.ts::save_server_presets` (planned) |
| T-1006 | GAME-SERVER-CREATION-R006 | Unit | Exercise the behaviour of: Quick create from preset. | The case passes and the game state matches the row. | `tests/game/server-creation/config-form.test.ts::quick_create_from_preset` (planned) |
| T-1007 | GAME-SERVER-CREATION-R007 | Unit | Exercise the behaviour of: Template validation. | The case passes and the game state matches the row. | `tests/game/server-creation/config-form.test.ts::template_validation` (planned) |
| T-1008 | GAME-SERVER-CREATION-R008 | Unit | Exercise the behaviour of: Create custom template. | The case passes and the game state matches the row. | `tests/game/server-creation/templates.test.ts::create_custom_template` (planned) |
| T-1009 | GAME-SERVER-CREATION-R009 | Unit | Exercise the behaviour of: Clone a server. | The case passes and the game state matches the row. | `tests/game/server-creation/clone.test.ts::clone_a_server` (planned) |
| T-1010 | GAME-SERVER-CREATION-R010 | Unit | Exercise the behaviour of: Delete a template. | The case passes and the game state matches the row. | `tests/game/server-creation/config-form.test.ts::delete_a_template` (planned) |
