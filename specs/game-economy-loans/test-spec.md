# GAME-ECONOMY-LOANS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ECONOMY-LOANS-R001 | Unit | Exercise the behaviour of: Apply for loan. | The case passes and the game state matches the row. | `tests/game/economy-loans/apply.test.ts::apply_for_loan` (planned) |
| T-1002 | GAME-ECONOMY-LOANS-R002 | Unit | Exercise the behaviour of: Approve loan. | The case passes and the game state matches the row. | `tests/game/economy-loans/approve.test.ts::approve_loan` (planned) |
| T-1003 | GAME-ECONOMY-LOANS-R003 | Unit | Exercise the behaviour of: Calculate interest. | The case passes and the game state matches the row. | `tests/game/economy-loans/interest.test.ts::calculate_interest` (planned) |
| T-1004 | GAME-ECONOMY-LOANS-R004 | Unit | Exercise the behaviour of: Repay loan. | The case passes and the game state matches the row. | `tests/game/economy-loans/repay.test.ts::repay_loan` (planned) |
