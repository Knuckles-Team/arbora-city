# GAME-MODES-CTF — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-MODES-CTF-R001 Implement and bind the test for Start CTF mode.
- [ ] T002 [US1] GAME-MODES-CTF-R002 Implement and bind the test for Place flags.
- [ ] T003 [US1] GAME-MODES-CTF-R003 Implement and bind the test for Pick up a flag.
- [ ] T004 [US1] GAME-MODES-CTF-R004 Implement and bind the test for Carry a flag.
- [ ] T005 [US2] GAME-MODES-CTF-R005 Implement and bind the test for Drop a flag.
- [ ] T006 [US2] GAME-MODES-CTF-R006 Implement and bind the test for Return a flag.
- [ ] T007 [US2] GAME-MODES-CTF-R007 Implement and bind the test for Reset flags.
- [ ] T008 [US2] GAME-MODES-CTF-R008 Implement and bind the test for End CTF match.
