# GAME-ECONOMY-REWARDS — Data model

Types this spec's rows add or use, by the file that owns them.

- `RewardEntry` (interface) in `src/game/economy/economy/rewards/define.ts`.
- `RewardTable` (interface) in `src/game/economy/economy/rewards/define.ts`.
- `DefineResult` (interface) in `src/game/economy/economy/rewards/define.ts`.
- `RollResult` (interface) in `src/game/economy/economy/rewards/roll.ts`.
- `CurrencyRewardResult` (interface) in `src/game/economy/economy/rewards/currency.ts`.
- `ItemRewardResult` (interface) in `src/game/economy/economy/rewards/item.ts`.
- `PlayerXpState` (interface) in `src/game/economy/economy/rewards/xp.ts`.
- `XpRewardResult` (interface) in `src/game/economy/economy/rewards/xp.ts`.
- `RewardSummary` (interface) in `src/game/economy/economy/rewards/display.ts`.
- `DailyBonusState` (interface) in `src/game/economy/economy/rewards/daily.ts`.
- `DailyBonusResult` (interface) in `src/game/economy/economy/rewards/daily.ts`.
- `PendingReward` (interface) in `src/game/economy/economy/rewards/claim.ts`.
- `ClaimResult` (interface) in `src/game/economy/economy/rewards/claim.ts`.
- Every record is plain data owned by `src/game/economy/economy/rewards/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
