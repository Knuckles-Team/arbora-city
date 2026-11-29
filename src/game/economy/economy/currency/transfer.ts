// <SPEC-ID>-R005
// GAME-ECONOMY-CURRENCY-R005
// Transfer money between players. The game transfers money from one player's wallet to another.

import type { Wallet } from './types.js';
import { getWallet, createWallet } from './create.js';
import { removeMoney } from './remove.js';
import { addMoney } from './add.js';

export interface TransferResult {
  fromWallet: Wallet;
  toWallet: Wallet;
  amount: number;
}

export function transferMoney(
  fromPlayerId: string,
  toPlayerId: string,
  amount: number,
): TransferResult {
  if (fromPlayerId === toPlayerId) {
    throw new Error('Cannot transfer to self');
  }

  if (amount <= 0) {
    throw new Error('Transfer amount must be positive');
  }

  // Check source has sufficient balance
  const fromWallet = getWallet(fromPlayerId);
  if (!fromWallet) {
    throw new Error(`No wallet found for player: ${fromPlayerId}`);
  }
  if (fromWallet.balance < amount) {
    throw new Error(`Insufficient balance: ${fromWallet.balance} < ${amount}`);
  }

  // Debit source
  const fromUpdated = removeMoney(fromPlayerId, amount, `Transfer to ${toPlayerId}`);

  // Ensure destination exists
  let toWallet = getWallet(toPlayerId);
  if (!toWallet) {
    toWallet = createWallet(toPlayerId);
  }

  // Credit destination
  const toUpdated = addMoney(toPlayerId, amount, `Transfer from ${fromPlayerId}`);

  return { fromWallet: fromUpdated, toWallet: toUpdated, amount };
}
