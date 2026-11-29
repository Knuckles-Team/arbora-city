// GAME-AI-DECISION-R001
// Decision types: Define AI decision-related interfaces and enums

export type DecisionPriority = 'critical' | 'high' | 'medium' | 'low' | 'idle';
export type DecisionAction = 'move' | 'attack' | 'defend' | 'flee' | 'interact' | 'idle';

export interface DecisionContext {
  health: number;
  ammo: number;
  hasTarget: boolean;
  targetDistance: number;
  threatLevel: number;
  teammates: { id: string; distance: number; health: number }[];
  objectives: { id: string; completed: boolean; distance: number }[];
}

export interface DecisionOption {
  action: DecisionAction;
  priority: DecisionPriority;
  score: number;
  target?: string;
  params?: Record<string, unknown>;
}

export interface DecisionResult {
  selectedAction: DecisionAction;
  targetId?: string;
  reason: string;
  priority: DecisionPriority;
  confidence: number; // 0.0 to 1.0
}
