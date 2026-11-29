// <SPEC-ID>-R006
// GAME-ECONOMY-CURRENCY-R006
// Spend money. The game deducts money from a wallet for a purchase.

import type { Wallet } from './types.js';
import { removeMoney } from './remove.js';

export function spendMoney(playerId: string, amount: number, description: string): Wallet {
  return removeMoney(playerId, amount, `Spend: ${description}`);
}
