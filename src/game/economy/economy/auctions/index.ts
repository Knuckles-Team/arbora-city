// GAME-ECONOMY-AUCTIONS — Auction system module
// spec: GAME-ECONOMY-AUCTIONS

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
} from './create.js';

export {
  placeBid,
  getTopBid,
  isValidBidAmount,
} from './bid.js';

export {
  TimerStatus,
  getTimerStatus,
  checkExpiredAuctions,
  checkAuctionWarnings,
  extendAuctionTime,
  cancelAuction,
} from './timer.js';

export {
  AuctionCompletionResult,
  completeAuction,
  completeAllExpired,
  getCompletionHistory,
} from './complete.js';

export {
  DeliveryResult,
  PlayerInventory,
  deliverAuctionItem,
  hasInventoryRoom,
  removeItem,
} from './deliver.js';

export {
  PlayerWallet,
  AuctionTransaction,
  TransferResult,
  transferAuctionMoney,
} from './transfer.js';
