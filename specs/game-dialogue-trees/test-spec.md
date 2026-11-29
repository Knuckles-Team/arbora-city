# GAME-DIALOGUE-TREES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DIALOGUE-TREES-R001 | Unit | Exercise the behaviour of: Define a dialogue tree. | The case passes and the game state matches the row. | `tests/game/dialogue-trees/test-001.test.ts::Define tree should create a dialogue tree with id, name, and root node` |
| T-1002 | GAME-DIALOGUE-TREES-R002 | Unit | Exercise the behaviour of: Start a dialogue. | The case passes and the game state matches the row. | `tests/game/dialogue-trees/test-002.test.ts::Start dialogue should start a dialogue at the root node` |
| T-1003 | GAME-DIALOGUE-TREES-R003 | Integration | Exercise the behaviour of: Present dialogue choices. | The case passes and the game state matches the row. | `tests/game/dialogue-trees/test-003.test.ts::Present choices should return choice texts` |
| T-1004 | GAME-DIALOGUE-TREES-R004 | Integration | Exercise the behaviour of: Follow a dialogue branch. | The case passes and the game state matches the row. | `tests/game/dialogue-trees/test-004.test.ts::Follow branch should build a dialogue path` |
| T-1005 | GAME-DIALOGUE-TREES-R005 | Integration | Exercise the behaviour of: End a dialogue. | The case passes and the game state matches the row. | `tests/game/dialogue-trees/test-005.test.ts::End dialogue should end an active dialogue` |
| T-1006 | GAME-DIALOGUE-TREES-R006 | Integration | Exercise the behaviour of: Show dialogue text. | The case passes and the game state matches the row. | `tests/game/dialogue-trees/test-006.test.ts::Show text should return the active dialogue text` |
| T-1007 | GAME-DIALOGUE-TREES-R007 | Unit | Exercise the behaviour of: Check dialogue conditions. | The case passes and the game state matches the row. | `tests/game/dialogue-trees/test-007.test.ts::Check conditions should evaluate a custom condition` |
| T-1008 | GAME-DIALOGUE-TREES-R008 | Unit | Exercise the behaviour of: Trigger dialogue actions. | The case passes and the game state matches the row. | `tests/game/dialogue-trees/test-008.test.ts::Trigger actions should set a flag` |
