// GAME-ECONOMY — Economy module entry point
// spec: GAME-ECONOMY-AUCTIONS, GAME-ECONOMY-BANK, GAME-ECONOMY-BLACKMARKET,
// GAME-ECONOMY-LOANS, GAME-ECONOMY-REWARDS, GAME-ECONOMY-WEALTH

// Auctions (GAME-ECONOMY-AUCTIONS)
export {
  AuctionStatus,
  AuctionItem,
  AuctionBid,
  Auction,
  AuctionConfig,
  getDefaultConfig,
  createAuction,
  listActiveAuctions,
  getAuction,
  placeBid,
  getTopBid,
  isValidBidAmount,
  TimerStatus,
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
  BankAccount,
  createAccount,
  getAccount,
  hasAccount,
  listAccounts,
  deleteAccount,
} from './bank/create.js';

export {
  DepositResult,
  deposit,
  depositCapped,
  depositFrom,
} from './bank/deposit.js';

export {
  WithdrawResult,
  withdraw,
  withdrawAll,
} from './bank/withdraw.js';

export {
  BalanceDisplay,
  displayBalance,
  formatCurrency,
  formatSigned,
  isPositive,
  isZero,
} from './bank/balance.js';

// Black Market (GAME-ECONOMY-BLACKMARKET)
export {
  BlackMarketItem,
  BlackMarketShop,
  defineShop,
  getShop,
  listShops,
  getAllRestrictedItems,
  isRestricted,
} from './blackmarket/define.js';

export {
  SellResult,
  sellToBlackMarket,
} from './blackmarket/sell.js';

export {
  BuyResult,
  buyFromBlackMarket,
} from './blackmarket/buy.js';

export {
  MarkupResult,
  markUpPrice,
  getMarkedUpPrices,
  dynamicMarkup,
  isMarkedUp,
} from './blackmarket/markup.js';

export {
  WantedLevelState,
  IncreaseResult,
  increaseWanted,
  decayWanted,
  isWanted,
  getStarDisplay,
} from './blackmarket/wanted.js';

export {
  MinimapState,
  hideLocation,
  showLocation,
  checkProximity,
  isHidden,
  getHiddenShops,
} from './blackmarket/hide.js';

// Loans (GAME-ECONOMY-LOANS)
export {
  LoanApplication,
  applyForLoan,
  getApplication,
  listApplications,
} from './loans/apply.js';

export {
  ApproveResult,
  approveLoan,
  denyLoan,
} from './loans/approve.js';

export {
  LoanState,
  createLoan,
  calculateInterest,
  getTotalOwed,
  getDailyInterest,
} from './loans/interest.js';

export {
  RepayResult,
  repayLoan,
  repayFull,
  isPaidOff,
} from './loans/repay.js';

// Rewards (GAME-ECONOMY-REWARDS)
export {
  RewardEntry,
  RewardTable,
  defineTable,
  getTable,
  listTables,
  getDailyTables,
} from './rewards/define.js';

export {
  RollResult,
  rollReward,
  rollMultiple,
  getExpectedValue,
} from './rewards/roll.js';

export {
  CurrencyRewardResult,
  grantCurrencyReward,
  grantFixedCurrency,
} from './rewards/currency.js';

export {
  ItemRewardResult,
  grantItemReward,
  grantAnyReward,
} from './rewards/item.js';

export {
  PlayerXpState,
  grantXpReward,
  xpRemaining,
  xpProgress,
} from './rewards/xp.js';

export {
  RewardSummary,
  buildSummary,
  formatSummary,
  hasCurrency,
} from './rewards/display.js';

export {
  DailyBonusState,
  applyDailyBonus,
  resetDailyClaim,
  isAvailable,
} from './rewards/daily.js';

export {
  PendingReward,
  queueReward,
  claimReward,
  getPlayerRewards,
  cleanExpired,
} from './rewards/claim.js';

// Wealth (GAME-ECONOMY-WEALTH)
export {
  WealthState,
  NetWorthResult,
  calculateNetWorth,
  formatNetWorth,
  getWealthTier,
} from './wealth/calc.js';

export {
  AssetUpdate,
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
  LiabilityUpdate,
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
  WealthDisplay,
  displayNetWorth,
  formatWealthReport,
} from './wealth/display.js';
