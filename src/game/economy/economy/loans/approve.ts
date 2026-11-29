// GAME-ECONOMY-LOANS-R002 — Approve a loan application
// spec: GAME-ECONOMY-LOANS-R002

import { type LoanApplication, getApplication } from './apply.js';

export interface ApproveResult {
  success: boolean;
  applicationId: string;
  loanId: string;
  approvedAmount: number;
  interestRate: number;
  monthlyPayment: number;
  totalRepayment: number;
  error?: string;
}

/**
 * Approve a loan application.
 * Sets the loan details: approved amount, interest rate, and monthly payment.
 */
export function approveLoan(
  applicationId: string,
  approvalMultiplier: number = 1.0,
): ApproveResult {
  const app = getApplication(applicationId);
  if (!app) {
    return { success: false, applicationId, loanId: '', approvedAmount: 0, interestRate: 0, monthlyPayment: 0, totalRepayment: 0, error: `Application ${applicationId} not found` };
  }

  if (app.status !== 'pending') {
    return { success: false, applicationId, loanId: '', approvedAmount: 0, interestRate: 0, monthlyPayment: 0, totalRepayment: 0, error: `Application is not pending (status: ${app.status})` };
  }

  const approvedAmount = Math.round(app.requestedAmount * approvalMultiplier);
  const monthlyRate = app.requestedInterestRate / 100 / 12;
  const months = app.requestedDuration / 30;

  // Calculate monthly payment using amortization formula
  let monthlyPayment: number;
  if (monthlyRate === 0) {
    monthlyPayment = approvedAmount / months;
  } else {
    monthlyPayment = (approvedAmount * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  }

  const totalRepayment = Math.round(monthlyPayment * months);

  app.status = 'approved';

  const loanId = `loan_${app.playerId}_${Date.now()}`;

  return {
    success: true,
    applicationId,
    loanId,
    approvedAmount,
    interestRate: app.requestedInterestRate,
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    totalRepayment,
  };
}

/** Deny a loan application. */
export function denyLoan(
  applicationId: string,
  reason: string,
): LoanApplication | undefined {
  const app = getApplication(applicationId);
  if (!app) return undefined;

  if (app.status !== 'pending') return app;

  app.status = 'denied';
  app.deniedReason = reason;
  return app;
}
