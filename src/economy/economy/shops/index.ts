// <SPEC-ID>-R001
// GAME-ECONOMY-SHOPS — Shop system manages all in-game shops

export type { ShopType, ShopLocation } from './define.js';
export { defineShop, getShop, listShops } from './define.js';
export type { ShopDefinition } from './define.js';
export { placeShop, getPlacedShop } from './place.js';
export type { PlacedShop } from './place.js';
export { buyItem } from './buy.js';
export { sellItem } from './sell.js';
export { queryInventory, queryItem } from './query.js';
export { restockShop } from './restock.js';
export { setItemPrice } from './prices.js';
export { showInteractionPrompt } from './prompt.js';
export type { ShopItem } from './types.js';
