// <SPEC-ID>-R007
// GAME-ECONOMY-CURRENCY-R007
// Earn money. The game adds money to a wallet from mission completion or activity.

import type { Wallet } from './types.js';
import { addMoney } from './add.js';

export function earnMoney(playerId: string, amount: number, description: string): Wallet {
  return addMoney(playerId, amount, `Earn: ${description}`);
}
