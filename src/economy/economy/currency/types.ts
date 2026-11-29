// <SPEC-ID>-R001
// GAME-ECONOMY-CURRENCY-R001
// Create a player wallet. The game creates a new wallet with an initial balance for a player.

export interface Wallet {
  playerId: string;
  balance: number;
  createdAt: number;
  updatedAt: number;
}

export interface Transaction {
  id: string;
  playerId: string;
  type: 'credit' | 'debit' | 'transfer_in' | 'transfer_out' | 'earn' | 'spend';
  amount: number;
  description: string;
  timestamp: number;
  counterpartyId?: string;
}

export interface CurrencyConfig {
  maxBalance: number;
  minBalance: number;
  transactionIdPrefix: string;
}
