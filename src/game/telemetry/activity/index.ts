// <GAME-TELEMETRY-ACTIVITY-R001>
export type ActivityCategory = 'combat' | 'movement' | 'social' | 'economy' | 'other';
export interface ActivityEvent { playerId: string; name: string; timestamp: number; category: ActivityCategory; }

const CATEGORY_BY_PREFIX: Record<string, ActivityCategory> = { fire: 'combat', hit: 'combat', kill: 'combat', move: 'movement', jump: 'movement', sprint: 'movement', chat: 'social', trade: 'economy', buy: 'economy', sell: 'economy' };

/** R002: categorize an event by its name prefix. */
export function categorizeActivity(name: string): ActivityCategory {
  const key = name.split(/[._:-]/)[0] ?? '';
  return CATEGORY_BY_PREFIX[key] ?? 'other';
}

/** R001: capture activity events. R003: aggregate them. */
export class ActivityTracker {
  private readonly events: ActivityEvent[] = [];
  capture(playerId: string, name: string, timestamp = Date.now()): ActivityEvent {
    const e: ActivityEvent = { playerId, name, timestamp, category: categorizeActivity(name) };
    this.events.push(e);
    return e;
  }
  aggregate(playerId?: string): Record<ActivityCategory, number> {
    const out: Record<ActivityCategory, number> = { combat: 0, movement: 0, social: 0, economy: 0, other: 0 };
    for (const e of this.events) if (playerId === undefined || e.playerId === playerId) out[e.category] += 1;
    return out;
  }
}
