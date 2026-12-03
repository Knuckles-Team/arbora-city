// CITY-AVATAR-R013 — Map keyboard keys to actions
// CITY-AVATAR-R013 — Map mouse buttons to actions

/** Represents a game action that can be bound to an input source. */
export interface ActionMapping {
  /** Unique identifier for the action. */
  actionId: string;
  /** Key code (keyboard), button index (mouse/gamepad), or axis name. */
  key: string | number;
  /** Type of input source: 'keyboard', 'mouseButton', 'mouseAxis', 'gamepadButton', 'gamepadAxis'. */
  source: 'keyboard' | 'mouseButton' | 'mouseAxis' | 'gamepadButton' | 'gamepadAxis';
  /** Human-readable label for this binding. */
  label: string;
  /** Priority: higher values win when multiple keys map to the same action. */
  priority: number;
}

/** Default key bindings for the game. */
export const DEFAULT_KEY_BINDINGS: ReadonlyMap<string, ActionMapping> = new Map([
  ['forward', { actionId: 'forward', key: 'KeyW', source: 'keyboard', label: 'Forward', priority: 1 }],
  ['backward', { actionId: 'backward', key: 'KeyS', source: 'keyboard', label: 'Backward', priority: 1 }],
  ['left', { actionId: 'left', key: 'KeyA', source: 'keyboard', label: 'Left', priority: 1 }],
  ['right', { actionId: 'right', key: 'KeyD', source: 'keyboard', label: 'Right', priority: 1 }],
  ['jump', { actionId: 'jump', key: 'Space', source: 'keyboard', label: 'Jump', priority: 2 }],
  ['sprint', { actionId: 'sprint', key: 'ShiftLeft', source: 'keyboard', label: 'Sprint', priority: 1 }],
  ['crouch', { actionId: 'crouch', key: 'KeyC', source: 'keyboard', label: 'Crouch', priority: 1 }],
  ['prone', { actionId: 'prone', key: 'KeyZ', source: 'keyboard', label: 'Prone', priority: 1 }],
  ['reload', { actionId: 'reload', key: 'KeyR', source: 'keyboard', label: 'Reload', priority: 2 }],
  ['interact', { actionId: 'interact', key: 'KeyE', source: 'keyboard', label: 'Interact', priority: 2 }],
  ['pause', { actionId: 'pause', key: 'Escape', source: 'keyboard', label: 'Pause Menu', priority: 10 }],
  ['switchWeapon1', { actionId: 'switchWeapon1', key: 'Digit1', source: 'keyboard', label: 'Switch Weapon 1', priority: 1 }],
  ['switchWeapon2', { actionId: 'switchWeapon2', key: 'Digit2', source: 'keyboard', label: 'Switch Weapon 2', priority: 1 }],
  ['switchWeapon3', { actionId: 'switchWeapon3', key: 'Digit3', source: 'keyboard', label: 'Switch Weapon 3', priority: 1 }],
  ['switchWeapon4', { actionId: 'switchWeapon4', key: 'Digit4', source: 'keyboard', label: 'Switch Weapon 4', priority: 1 }],
]);

/** Default mouse button bindings. */
export const DEFAULT_MOUSE_BINDINGS: ReadonlyMap<string, ActionMapping> = new Map([
  ['leftClick', { actionId: 'leftClick', key: 0, source: 'mouseButton', label: 'Left Click / Fire', priority: 1 }],
  ['rightClick', { actionId: 'rightClick', key: 2, source: 'mouseButton', label: 'Right Click / Aim', priority: 2 }],
  ['middleClick', { actionId: 'middleClick', key: 1, source: 'mouseButton', label: 'Middle Click', priority: 1 }],
]);

/** Combined lookup: actionId → ActionMapping. */
export class InputMapping {
  private readonly bindings: Map<string, ActionMapping> = new Map();

  constructor(bindings?: Iterable<[string, ActionMapping]>) {
    if (bindings) {
      for (const [id, binding] of bindings) {
        this.bindings.set(id, binding);
      }
    } else {
      for (const [id, binding] of DEFAULT_KEY_BINDINGS) {
        this.bindings.set(id, { ...binding });
      }
      for (const [id, binding] of DEFAULT_MOUSE_BINDINGS) {
        this.bindings.set(id, { ...binding });
      }
    }
  }

  /** Get the mapping for an action by id. Returns undefined if not found. */
  get(actionId: string): ActionMapping | undefined {
    return this.bindings.get(actionId);
  }

  /** Get the action id for a given key code. */
  findActionByCode(code: string): string | undefined {
    for (const [id, binding] of this.bindings) {
      if (binding.source === 'keyboard' && binding.key === code) {
        return id;
      }
    }
    return undefined;
  }

  /** Get the action id for a given mouse button. */
  findActionByMouseButton(button: number): string | undefined {
    for (const [id, binding] of this.bindings) {
      if (binding.source === 'mouseButton' && binding.key === button) {
        return id;
      }
    }
    return undefined;
  }

  /** Set a binding for an action, replacing any existing binding. */
  set(actionId: string, mapping: ActionMapping): void {
    this.bindings.set(actionId, { ...mapping });
  }

  /** Remove a binding by action id. */
  remove(actionId: string): void {
    this.bindings.delete(actionId);
  }

  /** Get all bindings for a source type. */
  getBySource(source: 'keyboard' | 'mouseButton' | 'mouseAxis' | 'gamepadButton' | 'gamepadAxis'): ReadonlyMap<string, ActionMapping> {
    const result = new Map<string, ActionMapping>();
    for (const [id, binding] of this.bindings) {
      if (binding.source === source) {
        result.set(id, binding);
      }
    }
    return result;
  }

  /** Get all action ids. */
  getActionIds(): readonly string[] {
    return Array.from(this.bindings.keys());
  }

  /** Serialize all bindings to a plain object. */
  toJSON(): Record<string, ActionMapping> {
    const obj: Record<string, ActionMapping> = {};
    for (const [id, binding] of this.bindings) {
      obj[id] = { ...binding };
    }
    return obj;
  }
}
