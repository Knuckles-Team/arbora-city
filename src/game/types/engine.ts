// CITY-RUNTIME-R001.6, CITY-RUNTIME-R006 — Engine platform types

/** Render quality presets. */
export type RenderQuality = 'low' | 'medium' | 'high';

/** Engine configuration loaded from config/engine.json (R004). */
export type EngineConfig = {
  renderQuality: RenderQuality;
  /** Simulation ticks per second. */
  simulationSpeed: number;
  /** Master audio volume in [0, 1]. */
  audioVolume: number;
  movement: {
    walkSpeed: number;
    sprintSpeed: number;
  };
};

/** A module initializer; resolves when the module is ready (R001). */
export type ModuleInitFn = () => Promise<void>;

/** An engine error with a machine-readable code (R001.1). */
export interface GameError {
  error: string;
  code: 'MODULE_TIMEOUT' | 'MODULE_ERROR';
}
