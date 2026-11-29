# GAME-JOIN-IP — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-JOIN-IP-R001 Implement and bind the test for Enter an IP address.
- [ ] T002 [US1] GAME-JOIN-IP-R002 Implement and bind the test for Connect by IP.
- [ ] T003 [US1] GAME-JOIN-IP-R003 Implement and bind the test for Validate IP format.
- [ ] T004 [US1] GAME-JOIN-IP-R004 Implement and bind the test for Perform NAT punch-through.
- [ ] T005 [US1] GAME-JOIN-IP-R005 Implement and bind the test for Save recent IPs.
- [ ] T006 [US2] GAME-JOIN-IP-R006 Implement and bind the test for Import server list.
- [ ] T007 [US2] GAME-JOIN-IP-R007 Implement and bind the test for Connect to a saved IP.
- [ ] T008 [US2] GAME-JOIN-IP-R008 Implement and bind the test for Remove a saved IP.
- [ ] T009 [US2] GAME-JOIN-IP-R009 Implement and bind the test for IP connection timeout.
- [ ] T010 [US2] GAME-JOIN-IP-R010 Implement and bind the test for IP error handling.
