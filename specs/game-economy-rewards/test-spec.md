# GAME-ECONOMY-REWARDS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ECONOMY-REWARDS-R001 | Contract | Define table. | Reward table created. | `economy-rewards/test-001.ts` |
| T-1002 | GAME-ECONOMY-REWARDS-R002 | Contract | Roll reward. | Reward selected. | `economy-rewards/test-002.ts` |
| T-1003 | GAME-ECONOMY-REWARDS-R003 | Contract | Grant reward. | Currency added. | `economy-rewards/test-003.ts` |
| T-1004 | GAME-ECONOMY-REWARDS-R004 | Contract | Grant reward. | Item granted. | `economy-rewards/test-004.ts` |
| T-1005 | GAME-ECONOMY-REWARDS-R005 | Contract | Grant reward. | XP granted. | `economy-rewards/test-005.ts` |
| T-1006 | GAME-ECONOMY-REWARDS-R006 | Contract | Display rewards. | Rewards displayed. | `economy-rewards/test-006.ts` |
| T-1007 | GAME-ECONOMY-REWARDS-R007 | Contract | Daily login. | Bonus granted. | `economy-rewards/test-007.ts` |
| T-1008 | GAME-ECONOMY-REWARDS-R008 | Contract | Claim reward. | Reward claimed. | `economy-rewards/test-008.ts` |
