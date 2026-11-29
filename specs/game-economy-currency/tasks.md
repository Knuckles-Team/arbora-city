# GAME-ECONOMY-CURRENCY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-ECONOMY-CURRENCY-R001 Implement and bind the test for Create a player wallet.
- [ ] T002 [US1] GAME-ECONOMY-CURRENCY-R002 Implement and bind the test for Query wallet balance.
- [ ] T003 [US1] GAME-ECONOMY-CURRENCY-R003 Implement and bind the test for Add money to wallet.
- [ ] T004 [US1] GAME-ECONOMY-CURRENCY-R004 Implement and bind the test for Remove money from wallet.
- [ ] T005 [US2] GAME-ECONOMY-CURRENCY-R005 Implement and bind the test for Transfer money between players.
- [ ] T006 [US2] GAME-ECONOMY-CURRENCY-R006 Implement and bind the test for Spend money.
- [ ] T007 [US2] GAME-ECONOMY-CURRENCY-R007 Implement and bind the test for Earn money.
- [ ] T008 [US2] GAME-ECONOMY-CURRENCY-R008 Implement and bind the test for Transfer history.
