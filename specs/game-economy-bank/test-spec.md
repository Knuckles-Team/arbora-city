# GAME-ECONOMY-BANK — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ECONOMY-BANK-R001 | Unit | Exercise the behaviour of: Create bank account. | The case passes and the game state matches the row. | `tests/game/economy-bank/create.test.ts::create_bank_account` (planned) |
| T-1002 | GAME-ECONOMY-BANK-R002 | Unit | Exercise the behaviour of: Deposit to bank. | The case passes and the game state matches the row. | `tests/game/economy-bank/deposit.test.ts::deposit_to_bank` (planned) |
| T-1003 | GAME-ECONOMY-BANK-R003 | Unit | Exercise the behaviour of: Withdraw from bank. | The case passes and the game state matches the row. | `tests/game/economy-bank/withdraw.test.ts::withdraw_from_bank` (planned) |
| T-1004 | GAME-ECONOMY-BANK-R004 | Unit | Exercise the behaviour of: Display balance. | The case passes and the game state matches the row. | `tests/game/economy-bank/balance.test.ts::display_balance` (planned) |
