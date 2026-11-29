# GAME-SCALE-BUS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-SCALE-BUS-R001 Implement and bind the test for Publish a message.
- [ ] T002 [US1] GAME-SCALE-BUS-R002 Implement and bind the test for Subscribe to a topic.
- [ ] T003 [US1] GAME-SCALE-BUS-R003 Implement and bind the test for Receive a message.
- [ ] T004 [US1] GAME-SCALE-BUS-R004 Implement and bind the test for Route a message.
- [ ] T005 [US1] GAME-SCALE-BUS-R005 Implement and bind the test for Broadcast an event.
- [ ] T006 [US2] GAME-SCALE-BUS-R006 Implement and bind the test for Unsubscribe from a topic.
- [ ] T007 [US2] GAME-SCALE-BUS-R007 Implement and bind the test for Acknowledge a message.
- [ ] T008 [US2] GAME-SCALE-BUS-R008 Implement and bind the test for Handle bus failure.
- [ ] T009 [US2] GAME-SCALE-BUS-R009 Implement and bind the test for Message persistence.
- [ ] T010 [US2] GAME-SCALE-BUS-R010 Implement and bind the test for Message ordering.
