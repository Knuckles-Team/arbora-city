# GAME-AI-BEHAVIOR-TREE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AI-BEHAVIOR-TREE-R001 Implement and bind the test for Define a behavior tree.
- [ ] T002 [US1] GAME-AI-BEHAVIOR-TREE-R002 Implement and bind the test for Tick a behavior tree.
- [ ] T003 [US1] GAME-AI-BEHAVIOR-TREE-R003 Implement and bind the test for Run a behavior node.
- [ ] T004 [US2] GAME-AI-BEHAVIOR-TREE-R004 Implement and bind the test for Sequence nodes.
- [ ] T005 [US2] GAME-AI-BEHAVIOR-TREE-R005 Implement and bind the test for Selector nodes.
- [ ] T006 [US2] GAME-AI-BEHAVIOR-TREE-R006 Implement and bind the test for Debug a behavior tree.
