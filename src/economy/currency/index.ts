// <SPEC-ID>-R001
// GAME-ECONOMY-CURRENCY — Currency system, money, wallets, and financial transactions

export { createWallet, getWallet } from './create.js';
export { queryBalance, queryWallet } from './query.js';
export { addMoney } from './add.js';
export { removeMoney } from './remove.js';
export { transferMoney } from './transfer.js';
export { spendMoney } from './spend.js';
export { earnMoney } from './earn.js';
export { recordTransaction, getTransactionHistory, getRecentTransactions } from './history.js';
export type { Wallet, Transaction, CurrencyConfig } from './types.js';
