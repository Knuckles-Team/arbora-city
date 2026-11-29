// GAME-SERVER-RULES-R003 — Rule customization by server admin

export interface CustomRule {
  /** Custom rule identifier */
  id: string;
  /** Rule name */
  name: string;
  /** Rule pattern (regex or keyword) */
  pattern: string;
  /** Action on match */
  action: 'warn' | 'mute' | 'kick' | 'ban';
  /** Whether enabled */
  enabled: boolean;
}

/** Allows server admins to customize rules */
export class RuleCustomizer {
  private readonly customRules = new Map<string, CustomRule>();

  /** Add a custom rule */
  addRule(rule: Omit<CustomRule, 'id'>): CustomRule {
    const fullRule: CustomRule = { ...rule, id: `custom-${Date.now()}-${Math.random().toString(36).substring(2, 8)}` };
    this.customRules.set(fullRule.id, fullRule);
    return fullRule;
  }

  /** Update a custom rule */
  updateRule(id: string, updates: Partial<Omit<CustomRule, 'id'>>): { success: boolean; error?: string } {
    const rule = this.customRules.get(id);
    if (!rule) return { success: false, error: 'Custom rule not found' };
    Object.assign(rule, updates);
    return { success: true };
  }

  /** Remove a custom rule */
  removeRule(id: string): boolean {
    return this.customRules.delete(id);
  }

  /** Get a custom rule */
  getRule(id: string): CustomRule | undefined {
    return this.customRules.get(id);
  }

  /** Get all custom rules */
  getAllRules(): CustomRule[] {
    return Array.from(this.customRules.values());
  }

  /** Toggle a custom rule */
  toggle(id: string, enabled: boolean): { success: boolean; error?: string } {
    const rule = this.customRules.get(id);
    if (!rule) return { success: false, error: 'Rule not found' };
    rule.enabled = enabled;
    return { success: true };
  }

  /** Count of custom rules */
  get count(): number {
    return this.customRules.size;
  }
}
