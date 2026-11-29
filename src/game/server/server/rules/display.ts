// GAME-SERVER-RULES-R004 — Rule display to players

export interface RuleDisplayEntry {
  /** Rule ID */
  ruleId: string;
  /** Rule name */
  name: string;
  /** Rule description */
  description: string;
  /** Category */
  category: string;
}

export type RuleDisplayMode = 'full' | 'summary' | 'category';

/** Displays server rules to connecting players */
export class RuleDisplay {
  /** Get all rules formatted for display */
  format(mode: RuleDisplayMode): RuleDisplayEntry[] {
    // In production, fetch from rule registry
    const rules: RuleDisplayEntry[] = [
      { ruleId: 'rule-1', name: 'Be respectful', description: 'No harassment, hate speech, or toxic behavior', category: 'behavior' },
      { ruleId: 'rule-2', name: 'No cheating', description: 'No exploits, hacks, or unauthorized modifications', category: 'behavior' },
      { ruleId: 'rule-3', name: 'No griefing', description: 'Do not intentionally hinder other players', category: 'team' },
      { ruleId: 'rule-4', name: 'Follow admin instructions', description: 'Admin decisions are final', category: 'general' },
    ];

    switch (mode) {
      case 'full':
        return rules;
      case 'summary':
        return rules.map((r) => ({ ...r, description: r.description.substring(0, 40) + '...' }));
      case 'category':
        return rules;
      default:
        return rules;
    }
  }

  /** Get rules for a specific category */
  getByCategory(category: string): RuleDisplayEntry[] {
    return this.format('full').filter((r) => r.category === category);
  }

  /** Format rules as a numbered list */
  asList(): string {
    return this.format('full')
      .map((r, i) => `${i + 1}. ${r.name}: ${r.description}`)
      .join('\n');
  }
}
