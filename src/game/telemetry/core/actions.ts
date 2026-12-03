// CITY-PERF-R013.3 — Player action collection

export type ActionType =
  | 'move'
  | 'jump'
  | 'sprint'
  | 'crouch'
  | 'fire'
  | 'reload'
  | 'interact'
  | 'pickup'
  | 'drop'
  | 'switchWeapon'
  | 'useItem'
  | 'enterVehicle'
  | 'exitVehicle'
  | 'custom';

export interface PlayerAction {
  type: ActionType;
  playerId: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

/**
 * Collects a player action event and adds it to the buffer.
 * <CITY-PERF-R013.3>
 */
export function collectAction(
  playerId: string,
  type: ActionType,
  metadata?: Record<string, unknown>,
): PlayerAction {
  return {
    type,
    playerId,
    timestamp: Date.now(),
    metadata,
  };
}

/**
 * Buffered action collector with a configurable window size.
 * <CITY-PERF-R013.3>
 */
export class ActionCollector {
  private actions: PlayerAction[] = [];
  private readonly maxActions: number;

  constructor(maxActions = 1000) {
    this.maxActions = maxActions;
  }

  /**
   * Records a player action.
   * <CITY-PERF-R013.3>
   */
  record(
    playerId: string,
    type: ActionType,
    metadata?: Record<string, unknown>,
  ): PlayerAction {
    const action = collectAction(playerId, type, metadata);
    this.actions.push(action);
    if (this.actions.length > this.maxActions) {
      this.actions.shift();
    }
    return action;
  }

  /**
   * Returns all buffered actions.
   * <CITY-PERF-R013.3>
   */
  getAll(): PlayerAction[] {
    return [...this.actions];
  }

  /**
   * Returns actions for a specific player.
   * <CITY-PERF-R013.3>
   */
  getByPlayer(playerId: string): PlayerAction[] {
    return this.actions.filter((a) => a.playerId === playerId);
  }

  /**
   * Returns actions of a specific type.
   * <CITY-PERF-R013.3>
   */
  getByType(type: ActionType): PlayerAction[] {
    return this.actions.filter((a) => a.type === type);
  }

  /**
   * Clears all buffered actions.
   * <CITY-PERF-R013.3>
   */
  clear(): void {
    this.actions = [];
  }
}
