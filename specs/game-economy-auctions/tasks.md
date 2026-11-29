# GAME-ECONOMY-AUCTIONS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-ECONOMY-AUCTIONS-R001 Implement and bind the test for Create an auction.
- [ ] T002 [US1] GAME-ECONOMY-AUCTIONS-R002 Implement and bind the test for Place a bid.
- [ ] T003 [US1] GAME-ECONOMY-AUCTIONS-R003 Implement and bind the test for Track auction timer.
- [ ] T004 [US2] GAME-ECONOMY-AUCTIONS-R004 Implement and bind the test for Complete an auction.
- [ ] T005 [US2] GAME-ECONOMY-AUCTIONS-R005 Implement and bind the test for Deliver auction item.
- [ ] T006 [US2] GAME-ECONOMY-AUCTIONS-R006 Implement and bind the test for Transfer auction money.
