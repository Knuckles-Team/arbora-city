# GAME-AI-BEHAVIOR-TREE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AI-BEHAVIOR-TREE-R001 | Unit | Exercise the behaviour of: Define a behavior tree. | The case passes and the game state matches the row. | `tests/game/ai-behavior-tree/test-001.test.ts::T-1001: createTree should create a tree with root` |
| T-1002 | GAME-AI-BEHAVIOR-TREE-R002 | Unit | Exercise the behaviour of: Tick a behavior tree. | The case passes and the game state matches the row. | `tests/game/ai-behavior-tree/test-002.test.ts::T-1002: tickTree should set tree status to running` |
| T-1003 | GAME-AI-BEHAVIOR-TREE-R003 | Unit | Exercise the behaviour of: Run a behavior node. | The case passes and the game state matches the row. | `tests/game/ai-behavior-tree/test-003.test.ts::T-1003: runActionNode should run action with execute handler` |
| T-1004 | GAME-AI-BEHAVIOR-TREE-R004 | Unit | Exercise the behaviour of: Sequence nodes. | The case passes and the game state matches the row. | `tests/game/ai-behavior-tree/test-004.test.ts::T-1004: runSequence should return success when all succeed` |
| T-1005 | GAME-AI-BEHAVIOR-TREE-R005 | Unit | Exercise the behaviour of: Selector nodes. | The case passes and the game state matches the row. | `tests/game/ai-behavior-tree/test-005.test.ts::T-1005: runSelector should return success on first success` |
| T-1006 | GAME-AI-BEHAVIOR-TREE-R006 | Integration | Exercise the behaviour of: Debug a behavior tree. | The case passes and the game state matches the row. | `tests/game/ai-behavior-tree/test-006.test.ts::T-1006: debugTree should return debug report` |
