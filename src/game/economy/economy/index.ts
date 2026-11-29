// GAME-ECONOMY — Economy module entry point
// spec: GAME-ECONOMY-AUCTIONS, GAME-ECONOMY-BANK, GAME-ECONOMY-BLACKMARKET,
// GAME-ECONOMY-LOANS, GAME-ECONOMY-REWARDS, GAME-ECONOMY-WEALTH

// Auctions (GAME-ECONOMY-AUCTIONS)
export {
  type AuctionStatus,
  type AuctionItem,
  type AuctionBid,
  type Auction,
  type AuctionConfig,
  getDefaultConfig,
  createAuction,
  listActiveAuctions,
  getAuction,
  placeBid,
  getTopBid,
  isValidBidAmount,
  type TimerStatus,
  getTimerStatus,
  checkExpiredAuctions,
  checkAuctionWarnings,
  extendAuctionTime,
  cancelAuction,
  completeAuction,
  deliverAuctionItem,
  transferAuctionMoney,
} from './auctions/index.js';

// Bank (GAME-ECONOMY-BANK)
export {
  type BankAccount,
  createAccount,
  getAccount,
  hasAccount,
  listAccounts,
  deleteAccount,
} from './bank/create.js';

export {
  type DepositResult,
  deposit,
  depositCapped,
  depositFrom,
} from './bank/deposit.js';

export {
  type WithdrawResult,
  withdraw,
  withdrawAll,
} from './bank/withdraw.js';

export {
  type BalanceDisplay,
  displayBalance,
  formatCurrency,
  formatSigned,
  isPositive,
  isZero,
} from './bank/balance.js';

// Black Market (GAME-ECONOMY-BLACKMARKET)
export {
  type BlackMarketItem,
  type BlackMarketShop,
  defineShop,
  getShop,
  listShops,
  getAllRestrictedItems,
  isRestricted,
} from './blackmarket/define.js';

export {
  type SellResult,
  sellToBlackMarket,
} from './blackmarket/sell.js';

export {
  type BuyResult,
  buyFromBlackMarket,
} from './blackmarket/buy.js';

export {
  type MarkupResult,
  markUpPrice,
  getMarkedUpPrices,
  dynamicMarkup,
  isMarkedUp,
} from './blackmarket/markup.js';

export {
  type WantedLevelState,
  type IncreaseResult,
  increaseWanted,
  decayWanted,
  isWanted,
  getStarDisplay,
} from './blackmarket/wanted.js';

export {
  type MinimapState,
  hideLocation,
  showLocation,
  checkProximity,
  isHidden,
  getHiddenShops,
} from './blackmarket/hide.js';

// Loans (GAME-ECONOMY-LOANS)
export {
  type LoanApplication,
  applyForLoan,
  getApplication,
  listApplications,
} from './loans/apply.js';

export {
  type ApproveResult,
  approveLoan,
  denyLoan,
} from './loans/approve.js';

export {
  type LoanState,
  createLoan,
  calculateInterest,
  getTotalOwed,
  getDailyInterest,
} from './loans/interest.js';

export {
  type RepayResult,
  repayLoan,
  repayFull,
  isPaidOff,
} from './loans/repay.js';

// Rewards (GAME-ECONOMY-REWARDS)
export {
  type RewardEntry,
  type RewardTable,
  defineTable,
  getTable,
  listTables,
  getDailyTables,
} from './rewards/define.js';

export {
  type RollResult,
  rollReward,
  rollMultiple,
  getExpectedValue,
} from './rewards/roll.js';

export {
  type CurrencyRewardResult,
  grantCurrencyReward,
  grantFixedCurrency,
} from './rewards/currency.js';

export {
  type ItemRewardResult,
  grantItemReward,
  grantAnyReward,
} from './rewards/item.js';

export {
  type PlayerXpState,
  grantXpReward,
  xpRemaining,
  xpProgress,
} from './rewards/xp.js';

export {
  type RewardSummary,
  buildSummary,
  formatSummary,
  hasCurrency,
} from './rewards/display.js';

export {
  type DailyBonusState,
  applyDailyBonus,
  resetDailyClaim,
  isAvailable,
} from './rewards/daily.js';

export {
  type PendingReward,
  queueReward,
  claimReward,
  getPlayerRewards,
  cleanExpired,
} from './rewards/claim.js';

// Wealth (GAME-ECONOMY-WEALTH)
export {
  type WealthState,
  type NetWorthResult,
  calculateNetWorth,
  formatNetWorth,
  getWealthTier,
} from './wealth/calc.js';

export {
  type AssetUpdate,
  setCash,
  setBankBalance,
  addVehicle,
  removeVehicle,
  setProperty,
  setInventoryValue,
  updateAssets,
  getTotalAssets,
} from './wealth/assets.js';

export {
  type LiabilityUpdate,
  setLoans,
  addLoan,
  reduceLoans,
  setDebts,
  addDebt,
  reduceDebts,
  updateLiabilities,
  getTotalLiabilities,
  isInDebt,
} from './wealth/liabilities.js';

export {
  type WealthDisplay,
  displayNetWorth,
  formatWealthReport,
} from './wealth/display.js';
