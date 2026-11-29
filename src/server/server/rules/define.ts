// GAME-SERVER-RULES-R001 — Game rule definitions and category system

export type RuleCategory = 'behavior' | 'chat' | 'team' | 'weapon' | 'map' | 'general';

export interface RuleDefinition {
  /** Unique rule identifier */
  id: string;
  /** Display name */
  name: string;
  /** Rule description */
  description: string;
  /** Category */
  category: RuleCategory;
  /** Whether the rule is currently active */
  enabled: boolean;
  /** Severity: warning, kick, ban */
  severity: 'warning' | 'kick' | 'ban';
}

export interface ServerRule {
  /** The rule definition */
  definition: RuleDefinition;
  /** Per-server overrides */
  overrides?: {
    enabled?: boolean;
    severity?: RuleDefinition['severity'];
  };
}

/** Manages game rules for a server */
export class ServerRuleManager {
  private readonly rules = new Map<string, ServerRule>();
  private readonly categories = new Map<RuleCategory, string[]>();

  /** Register a rule definition */
  addRule(definition: RuleDefinition, overrides?: { enabled?: boolean; severity?: RuleDefinition['severity'] }): ServerRule {
    const rule: ServerRule = {
      definition,
      overrides,
    };
    this.rules.set(definition.id, rule);
    if (!this.categories.has(definition.category)) {
      this.categories.set(definition.category, []);
    }
    this.categories.get(definition.category)!.push(definition.id);
    return rule;
  }

  /** Get a rule by ID */
  getRule(id: string): ServerRule | undefined {
    return this.rules.get(id);
  }

  /** Get all rules */
  getAllRules(): ServerRule[] {
    return Array.from(this.rules.values());
  }

  /** Get rules by category */
  getByCategory(category: RuleCategory): ServerRule[] {
    const ids = this.categories.get(category) ?? [];
    return ids.map((id) => this.rules.get(id)).filter((r): r is ServerRule => !!r);
  }

  /** Toggle a rule's active state */
  toggle(id: string, enabled: boolean): { success: boolean; error?: string } {
    const rule = this.rules.get(id);
    if (!rule) return { success: false, error: 'Rule not found' };
    if (rule.overrides) {
      rule.overrides.enabled = enabled;
    } else {
      rule.overrides = { enabled };
    }
    return { success: true };
  }

  /** Change severity */
  setSeverity(id: string, severity: RuleDefinition['severity']): { success: boolean; error?: string } {
    const rule = this.rules.get(id);
    if (!rule) return { success: false, error: 'Rule not found' };
    if (!rule.overrides) rule.overrides = {};
    rule.overrides.severity = severity;
    return { success: true };
  }

  /** Remove a rule */
  remove(id: string): boolean {
    return this.rules.delete(id);
  }

  /** Count of active rules */
  get activeCount(): number {
    return this.getAllRules().filter((r) => {
      if (r.overrides && r.overrides.enabled === false) return false;
      return true;
    }).length;
  }

  /** Get all categories */
  getCategories(): RuleCategory[] {
    return Array.from(this.categories.keys());
  }

  /** Count of rules */
  get count(): number {
    return this.rules.size;
  }
}
