// GAME-SERVER-RULES-R002 — Rule enforcement engine

export interface RuleContext {
  /** Player performing the action */
  playerId: string;
  /** Player display name */
  playerName: string;
  /** Action type */
  action: string;
  /** Additional context */
  details: Record<string, string>;
}

export interface RuleViolation {
  ruleId: string;
  ruleName: string;
  severity: 'warning' | 'kick' | 'ban';
  context: RuleContext;
  timestamp: number;
}

export interface RuleResult {
  /** Whether the action was allowed */
  allowed: boolean;
  /** Violations (if any) */
  violations?: RuleViolation[];
  /** Action message to show */
  message?: string;
}

/** Enforces rules on player actions */
export class RuleEnforcer {
  private readonly violationHistory = new Map<string, ViolationRecord[]>();
  private readonly violationCounts = new Map<string, number>();

  /** Check an action against all rules */
  check(action: RuleContext, rules: { id: string; severity: 'warning' | 'kick' | 'ban' }[]): RuleResult {
    const violations: RuleViolation[] = [];
    for (const rule of rules) {
      // In production, match actions to specific rules
      // Here we simulate a check
      if (this.shouldViolate(rule, action)) {
        const violation: RuleViolation = {
          ruleId: rule.id,
          ruleName: rule.id,
          severity: rule.severity,
          context: action,
          timestamp: Date.now(),
        };
        violations.push(violation);
        this.recordViolation(action.playerId, violation);
      }
    }

    if (violations.length === 0) {
      return { allowed: true };
    }

    // Determine severity of most severe violation
    const severities = violations.map((v) => v.severity);
    const maxSeverity = this.highestSeverity(severities);

    return {
      allowed: maxSeverity !== 'ban',
      violations,
      message: maxSeverity === 'ban' ? 'You have been banned for rule violation' : `Rule violation: ${violations.length} issue(s)`,
    };
  }

  /** Check a single rule */
  checkSingle(ruleId: string, severity: 'warning' | 'kick' | 'ban', action: RuleContext): RuleResult {
    if (this.shouldViolate({ id: ruleId, severity }, action)) {
      const violation: RuleViolation = {
        ruleId, ruleName: ruleId, severity, context: action, timestamp: Date.now(),
      };
      this.recordViolation(action.playerId, violation);
      return {
        allowed: severity !== 'ban',
        violations: [violation],
        message: severity === 'ban' ? 'Banned for rule violation' : 'Rule violation detected',
      };
    }
    return { allowed: true };
  }

  /** Get violation history for a player */
  getViolationHistory(playerId: string): ViolationRecord[] {
    return this.violationHistory.get(playerId) ?? [];
  }

  /** Get violation count for a player */
  getViolationCount(playerId: string): number {
    return this.violationCounts.get(playerId) ?? 0;
  }

  /** Clear violation history for a player */
  clearViolations(playerId: string): void {
    this.violationHistory.delete(playerId);
    this.violationCounts.delete(playerId);
  }

  private shouldViolate(_rule: { id: string; severity: 'warning' | 'kick' | 'ban' }, _action: RuleContext): boolean {
    // Simplified — in production, use actual rule logic
    return false;
  }

  private highestSeverity(severities: Array<'warning' | 'kick' | 'ban'>): 'warning' | 'kick' | 'ban' {
    if (severities.includes('ban')) return 'ban';
    if (severities.includes('kick')) return 'kick';
    return 'warning';
  }

  private recordViolation(playerId: string, violation: RuleViolation): void {
    if (!this.violationHistory.has(playerId)) {
      this.violationHistory.set(playerId, []);
    }
    this.violationHistory.get(playerId)!.push({ ...violation, accumulated: 0 });
    this.violationCounts.set(playerId, (this.violationCounts.get(playerId) ?? 0) + 1);
  }
}

export interface ViolationRecord {
  ruleId: string;
  ruleName: string;
  severity: 'warning' | 'kick' | 'ban';
  timestamp: number;
  accumulated: number;
}
