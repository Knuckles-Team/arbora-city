# GAME-NETWORKING-NAT — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NETWORKING-NAT-R001 Implement and bind the test for Discover public IP address.
- [ ] T002 [US1] GAME-NETWORKING-NAT-R002 Implement and bind the test for Gather local network interfaces.
- [ ] T003 [US1] GAME-NETWORKING-NAT-R003 Implement and bind the test for Create an ICE offer.
- [ ] T004 [US1] GAME-NETWORKING-NAT-R004 Implement and bind the test for Accept an ICE answer.
- [ ] T005 [US2] GAME-NETWORKING-NAT-R005 Implement and bind the test for Establish a P2P connection.
- [ ] T006 [US2] GAME-NETWORKING-NAT-R006 Implement and bind the test for Fallback to TURN.
- [ ] T007 [US2] GAME-NETWORKING-NAT-R007 Implement and bind the test for Monitor connection quality.
- [ ] T008 [US2] GAME-NETWORKING-NAT-R008 Implement and bind the test for Handle connection drop.
