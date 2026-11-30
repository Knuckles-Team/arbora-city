// GAME-ECONOMY-LOANS-R004 — Repay a loan
// spec: GAME-ECONOMY-LOANS-R004

import { LoanState, calculateInterest } from './interest.js';

export interface RepayResult {
  success: boolean;
  remainingBalance: number;
  amountApplied: number;
  interestPaid: number;
  principalPaid: number;
  loanClosed: boolean;
  error?: string;
}

/**
 * Repay part or all of a loan.
 * Payments are applied first to accrued interest, then to principal.
 */
export function repayLoan(
  loan: LoanState,
  paymentAmount: number,
  currentMs: number,
): RepayResult {
  if (paymentAmount <= 0) {
    return { success: false, remainingBalance: loan.remaining, amountApplied: 0, interestPaid: 0, principalPaid: 0, loanClosed: false, error: 'Payment must be greater than 0' };
  }

  // First calculate any interest accrued since last check
  const interestResult = calculateInterest(loan, currentMs);
  const interestAccrued = interestResult.interestAccrued;

  // Apply payment: first to interest, then to principal
  let amountApplied = Math.min(paymentAmount, loan.remaining);
  let interestPaid: number;
  let principalPaid: number;

  if (interestAccrued > 0) {
    // Pay off accrued interest first
    interestPaid = Math.min(interestAccrued, amountApplied);
    principalPaid = amountApplied - interestPaid;
    loan.remaining += interestAccrued - interestPaid;
    loan.remaining -= principalPaid;
  } else {
    interestPaid = 0;
    principalPaid = amountApplied;
    loan.remaining -= principalPaid;
  }

  loan.remaining = Math.max(0, loan.remaining);

  const loanClosed = loan.remaining <= 0;
  if (loanClosed) {
    loan.remaining = 0;
  }

  loan.lastInterestDate = currentMs;

  return {
    success: true,
    remainingBalance: loan.remaining,
    amountApplied,
    interestPaid,
    principalPaid,
    loanClosed,
  };
}

/**
 * Repay a full loan in one payment.
 */
export function repayFull(loan: LoanState, currentMs: number): RepayResult {
  return repayLoan(loan, loan.remaining, currentMs);
}

/** Check if a loan is fully paid. */
export function isPaidOff(loan: LoanState): boolean {
  return loan.remaining <= 0;
}

// Re-export so tests can import from repay.js
export { createLoan, calculateInterest, LoanState } from './interest.js';
