// GAME-ECONOMY-LOANS-R003 — Calculate interest on an active loan
// spec: GAME-ECONOMY-LOANS-R003

export interface LoanState {
  loanId: string;
  playerId: string;
  principal: number; // original amount
  remaining: number; // outstanding balance
  interestRate: number; // annual percentage
  startDate: number;
  lastInterestDate: number;
  monthlyPayment: number;
}

export interface InterestResult {
  success: boolean;
  interestAccrued: number;
  newBalance: number;
  dailyInterest: number;
  error?: string;
}

/**
 * Create a loan state record.
 */
export function createLoan(
  loanId: string,
  playerId: string,
  principal: number,
  interestRate: number,
  monthlyPayment: number,
): LoanState {
  return {
    loanId,
    playerId,
    principal,
    remaining: principal,
    interestRate,
    startDate: Date.now(),
    lastInterestDate: Date.now(),
    monthlyPayment,
  };
}

/**
 * Calculate and accrue interest on a loan for a given time period.
 * Interest = remaining balance * annual rate * (days elapsed / 365).
 */
export function calculateInterest(
  loan: LoanState,
  currentMs: number,
): InterestResult {
  if (loan.remaining <= 0) {
    return { success: true, interestAccrued: 0, newBalance: 0, dailyInterest: 0 };
  }

  const elapsedMs = currentMs - loan.lastInterestDate;
  const elapsedDays = elapsedMs / (1000 * 60 * 60 * 24);

  const dailyRate = loan.interestRate / 100 / 365;
  const interestAccrued = Math.round(loan.remaining * dailyRate * elapsedDays * 100) / 100;

  const newBalance = loan.remaining + interestAccrued;

  return {
    success: true,
    interestAccrued,
    newBalance,
    dailyInterest: Math.round(loan.remaining * dailyRate * 100) / 100,
  };
}

/**
 * Get the total amount owed (principal + accrued interest).
 */
export function getTotalOwed(loan: LoanState): number {
  return loan.remaining;
}

/** Get the daily interest cost. */
export function getDailyInterest(loan: LoanState): number {
  if (loan.remaining <= 0 || loan.interestRate <= 0) return 0;
  return Math.round(loan.remaining * (loan.interestRate / 100 / 365) * 100) / 100;
}

// Re-export so tests can import from interest.ts
export { repayLoan, repayFull, isPaidOff, RepayResult } from './repay.js';
