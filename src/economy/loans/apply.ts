// GAME-ECONOMY-LOANS-R001 — Apply for a loan
// spec: GAME-ECONOMY-LOANS-R001

export interface LoanApplication {
  applicationId: string;
  playerId: string;
  requestedAmount: number;
  requestedDuration: number; // days
  requestedInterestRate: number; // percentage
  creditScore: number;
  status: 'pending' | 'approved' | 'denied';
  appliedAt: number;
  deniedReason?: string;
}

export interface ApplyResult {
  success: boolean;
  application: LoanApplication | null;
  error?: string;
}

const applications: Map<string, LoanApplication> = new Map();
let applicationCounter = 0;

/**
 * Apply for a loan.
 * The application is submitted with a pending status until approved or denied.
 */
export function applyForLoan(
  playerId: string,
  requestedAmount: number,
  requestedDuration: number,
  creditScore: number,
): ApplyResult {
  if (requestedAmount <= 0) {
    return { success: false, application: null, error: 'Loan amount must be greater than 0' };
  }

  if (requestedDuration <= 0 || requestedDuration > 365) {
    return { success: false, application: null, error: 'Duration must be between 1 and 365 days' };
  }

  // Calculate a reasonable interest rate based on credit score
  // Higher credit score = lower interest rate
  let interestRate: number;
  if (creditScore >= 800) {
    interestRate = 2.0; // 2%
  } else if (creditScore >= 600) {
    interestRate = 5.0; // 5%
  } else if (creditScore >= 400) {
    interestRate = 10.0; // 10%
  } else {
    interestRate = 20.0; // 20%
  }

  const application: LoanApplication = {
    applicationId: `loan_app_${playerId}_${++applicationCounter}_${Date.now()}`,
    playerId,
    requestedAmount,
    requestedDuration,
    requestedInterestRate: interestRate,
    creditScore,
    status: 'pending',
    appliedAt: Date.now(),
  };

  applications.set(application.applicationId, application);
  return { success: true, application };
}

/** Get an application by ID. */
export function getApplication(id: string): LoanApplication | undefined {
  return applications.get(id);
}

/** List all applications for a player. */
export function listApplications(playerId: string): LoanApplication[] {
  const result: LoanApplication[] = [];
  for (const app of applications.values()) {
    if (app.playerId === playerId) {
      result.push(app);
    }
  }
  return result;
}

// Re-export related functions so tests can import everything from apply.js
export { approveLoan, denyLoan, ApproveResult } from './approve.js';
export { repayLoan, repayFull, isPaidOff, RepayResult } from './repay.js';
export { createLoan, calculateInterest, LoanState, getTotalOwed, getDailyInterest } from './interest.js';
