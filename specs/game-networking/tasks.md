# GAME-NETWORKING — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NETWORKING-R001 Implement and bind the test for Establish a WebSocket connection.
- [ ] T002 [US1] GAME-NETWORKING-R002 Implement and bind the test for Serialize a game message.
- [ ] T003 [US1] GAME-NETWORKING-R003 Implement and bind the test for Deserialize a received message.
- [ ] T004 [US1] GAME-NETWORKING-R004 Implement and bind the test for Send a reliable message.
- [ ] T005 [US1] GAME-NETWORKING-R005 Implement and bind the test for Send an unreliable message.
- [ ] T006 [US2] GAME-NETWORKING-R006 Implement and bind the test for Handle message ordering.
- [ ] T007 [US2] GAME-NETWORKING-R007 Implement and bind the test for Detect packet loss.
- [ ] T008 [US2] GAME-NETWORKING-R008 Implement and bind the test for Retransmit lost messages.
- [ ] T009 [US2] GAME-NETWORKING-R009 Implement and bind the test for Compress game messages.
- [ ] T010 [US2] GAME-NETWORKING-R010 Implement and bind the test for Disconnect gracefully.
