// <SPEC-ID>-R001
// GAME-ECONOMY-MARKET — Dynamic pricing, market fluctuations, and supply and demand

export { calculatePrice } from './price.js';
export type { PriceInfo } from './price.js';
export { updateSupply } from './supply.js';
export { getMarketState } from './supply.js';
export type { SupplyUpdate } from './supply.js';
export { updateDemand } from './demand.js';
export { fluctuatePrice } from './fluctuate.js';
export { trackPrice, getPriceHistory } from './history.js';
export type { PriceRecord } from './history.js';
export { findPriceTrend } from './trends.js';
export type { PriceTrend, TrendDirection } from './trends.js';
export { triggerMarketEvent } from './event.js';
export { displayMarketPrice } from './display.js';
