// <SPEC-ID>-R002
// GAME-ECONOMY-CURRENCY-R002
// Query wallet balance. The game returns the current balance of a player's wallet.

import type { Wallet } from './types.js';
import { getWallet } from './create.js';

export function queryBalance(playerId: string): number {
  const wallet = getWallet(playerId);
  if (!wallet) {
    throw new Error(`No wallet found for player: ${playerId}`);
  }
  return wallet.balance;
}

export function queryWallet(playerId: string): Wallet {
  const wallet = getWallet(playerId);
  if (!wallet) {
    throw new Error(`No wallet found for player: ${playerId}`);
  }
  return wallet;
}
