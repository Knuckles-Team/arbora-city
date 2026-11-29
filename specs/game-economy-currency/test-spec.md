# GAME-ECONOMY-CURRENCY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ECONOMY-CURRENCY-R001 | Contract | Create wallet. | Wallet created with balance. | `economy-currency/test-001.ts` |
| T-1002 | GAME-ECONOMY-CURRENCY-R002 | Contract | Query balance. | Balance returned. | `economy-currency/test-002.ts` |
| T-1003 | GAME-ECONOMY-CURRENCY-R003 | Contract | Add money. | Balance increased. | `economy-currency/test-003.ts` |
| T-1004 | GAME-ECONOMY-CURRENCY-R004 | Contract | Remove money. | Balance decreased. | `economy-currency/test-004.ts` |
| T-1005 | GAME-ECONOMY-CURRENCY-R005 | Contract | Transfer money. | Money transferred. | `economy-currency/test-005.ts` |
| T-1006 | GAME-ECONOMY-CURRENCY-R006 | Contract | Spend money. | Money deducted. | `economy-currency/test-006.ts` |
| T-1007 | GAME-ECONOMY-CURRENCY-R007 | Contract | Earn money. | Money added. | `economy-currency/test-007.ts` |
| T-1008 | GAME-ECONOMY-CURRENCY-R008 | Contract | Query history. | History displayed. | `economy-currency/test-008.ts` |
