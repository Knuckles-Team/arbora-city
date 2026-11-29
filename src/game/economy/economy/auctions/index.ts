// GAME-ECONOMY-AUCTIONS — Auction system module
// spec: GAME-ECONOMY-AUCTIONS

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
} from './create.js';

export {
  placeBid,
  getTopBid,
  isValidBidAmount,
} from './bid.js';

export {
  type TimerStatus,
  getTimerStatus,
  checkExpiredAuctions,
  checkAuctionWarnings,
  extendAuctionTime,
  cancelAuction,
} from './timer.js';

export {
  type AuctionCompletionResult,
  completeAuction,
  completeAllExpired,
  getCompletionHistory,
} from './complete.js';

export {
  type DeliveryResult,
  type PlayerInventory,
  deliverAuctionItem,
  hasInventoryRoom,
  removeItem,
} from './deliver.js';

export {
  type PlayerWallet,
  type AuctionTransaction,
  type TransferResult,
  transferAuctionMoney,
} from './transfer.js';
