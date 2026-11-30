/**
 * @file test-economy-loans-approve-repay-002
 * spec: GAME-ECONOMY-LOANS-R002, GAME-ECONOMY-LOANS-R004
 */
import { describe, it, expect } from 'vitest';
import { applyForLoan } from '../../src/economy/loans/apply';
import { approveLoan, denyLoan } from '../../src/economy/loans/approve';
import { repayLoan, repayFull, isPaidOff } from '../../src/economy/loans/repay';
import { createLoan, calculateInterest } from '../../src/economy/loans/interest';
import type { LoanApplication } from '../../src/economy/loans/apply';

describe('GAME-ECONOMY-LOANS-R002 — Approve and deny loans', () => {
  it('should approve a loan application', () => {
    const applyResult = applyForLoan('approve_player_x', 10000, 30, 850);
    const approveResult = approveLoan(applyResult.application!.applicationId);

    expect(approveResult.success).toBe(true);
    expect(approveResult.approvedAmount).toBe(10000);
    expect(approveResult.interestRate).toBe(2.0);
    expect(approveResult.loanId).toBeDefined();
    expect(approveResult.monthlyPayment).toBeGreaterThan(0);
    expect(approveResult.totalRepayment).toBeGreaterThan(10000);
  });

  it('should approve with a multiplier', () => {
    const applyResult = applyForLoan('approve_mult_x', 10000, 30, 700);
    const approveResult = approveLoan(applyResult.application!.applicationId, 0.8);

    expect(approveResult.success).toBe(true);
    expect(approveResult.approvedAmount).toBe(8000);
  });

  it('should deny a loan application', () => {
    const applyResult = applyForLoan('deny_player_x', 5000, 30, 300);
    const denied = denyLoan(applyResult.application!.applicationId, 'Bad credit history');

    expect(denied?.status).toBe('denied');
    expect(denied?.deniedReason).toBe('Bad credit history');
  });

  it('should fail to approve non-existent application', () => {
    const result = approveLoan('no_app_id');
    expect(result.success).toBe(false);
    expect(result.error).toContain('not found');
  });

  it('should fail to approve non-pending application', () => {
    const applyResult = applyForLoan('already_approved_x', 1000, 30, 700);
    approveLoan(applyResult.application!.applicationId);
    // Try again - should fail
    const result = approveLoan(applyResult.application!.applicationId);
    expect(result.success).toBe(false);
    expect(result.error).toContain('not pending');
  });

  it('should fail to approve with invalid application ID', () => {
    const result = approveLoan('invalid_app', 1.0);
    expect(result.success).toBe(false);
  });

  it('should fail to deny non-existent application', () => {
    const result = denyLoan('no_app', 'reason');
    expect(result).toBeUndefined();
  });
});

describe('GAME-ECONOMY-LOANS-R004 — Repay loans', () => {
  it('should repay a loan partially', () => {
    const loan = createLoan('repay_loan_x', 'player_1', 5000, 5.0, 43.0);
    const now = Date.now();
    const result = repayLoan(loan, 1000, now);
    expect(result.success).toBe(true);
    expect(result.remainingBalance).toBeLessThan(5000);
    expect(result.loanClosed).toBe(false);
  });

  it('should repay a loan fully', () => {
    const loan = createLoan('full_repay_x', 'player_1', 5000, 5.0, 43.0);
    const now = Date.now();
    const result = repayFull(loan, now);
    expect(result.success).toBe(true);
    expect(result.remainingBalance).toBe(0);
    expect(result.loanClosed).toBe(true);
  });

  it('should mark loan as paid off', () => {
    const loan = createLoan('paid_off_x', 'player_1', 5000, 5.0, 43.0);
    const now = Date.now();
    repayFull(loan, now);
    expect(isPaidOff(loan)).toBe(true);
  });

  it('should fail on zero payment', () => {
    const loan = createLoan('zero_pay_x', 'player_1', 5000, 5.0, 43.0);
    const now = Date.now();
    const result = repayLoan(loan, 0, now);
    expect(result.success).toBe(false);
    expect(result.error).toContain('greater than 0');
  });

  it('should fail on negative payment', () => {
    const loan = createLoan('neg_pay_x', 'player_1', 5000, 5.0, 43.0);
    const now = Date.now();
    const result = repayLoan(loan, -100, now);
    expect(result.success).toBe(false);
  });

  it('should pay interest before principal', () => {
    const loan = createLoan('int_first_x', 'player_1', 1000, 10.0, 9.0);
    // Fast forward 30 days to accrue interest
    const now = Date.now();
    const thirtyDaysLater = now + (30 * 24 * 60 * 60 * 1000);

    // Calculate interest first
    calculateInterest(loan, thirtyDaysLater);

    // Pay with a small amount - should go entirely to interest
    const result = repayLoan(loan, 1, thirtyDaysLater);
    expect(result.success).toBe(true);
    expect(result.interestPaid).toBeGreaterThan(0);
  });

  it('should close loan when remaining is zero', () => {
    const loan = createLoan('close_zero_x', 'player_1', 5000, 5.0, 43.0);
    const now = Date.now();
    const result = repayLoan(loan, 5000, now);
    expect(result.loanClosed).toBe(true);
    expect(result.remainingBalance).toBe(0);
  });

  it('repayFull should be same as repaying full amount', () => {
    const loan1 = createLoan('repay_full_test_x', 'player_1', 5000, 5.0, 43.0);
    const now = Date.now();

    const result1 = repayLoan(loan1, 5000, now);
    const result2 = repayFull(loan1, now);

    expect(result1.remainingBalance).toBe(result2.remainingBalance);
  });
});
