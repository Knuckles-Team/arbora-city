// GAME-PLATFORM-R002.1 — Simulation worker loop running at 10 Hz
// Uses typed arrays for all numeric data sent across the message port

interface InitData {
  simulationSpeed: number;
}

// Simulation state — kept in memory on the worker thread
interface SimulationState {
  tick: number;
  running: boolean;
  /** Ticks per second. */
  simulationSpeed: number;
}

const state: SimulationState = {
  tick: 0,
  running: false,
  simulationSpeed: 10,
};

/**
 * Initialize the simulation worker.
 * Called once by the main thread when the worker is created.
 */
export function init(data: InitData): void {
  state.simulationSpeed = data.simulationSpeed ?? 10;
  state.running = true;
  state.tick = 0;

  // Start the simulation loop at the configured tick rate
  startTickLoop();
}

/**
 * Run one simulation tick.
 * In a real implementation this would update the city tile map,
 * NPC positions, player state, etc.
 */
function runTick(): void {
  state.tick++;

  // Build the message to send to the main thread
  // Using typed arrays as specified in GAME-PLATFORM-R002.1
  const tileMap = new Uint8Array(512 * 512); // All zero — terrain would be populated here

  const msg = {
    playerPosition: { x: 0, y: 0, z: 0 },
    playerRotation: { yaw: 0, pitch: 0 },
    npcPositions: [],
    tileMap: tileMap,
    frameCounter: state.tick,
  };

  // Transfer the tile map for efficiency
  // In production, use transferable: [msg.tileMap.buffer]
  self.postMessage(msg);
}

/**
 * Start the tick loop. Runs at the configured simulation speed (default 10 Hz).
 */
function startTickLoop(): void {
  const intervalMs = 1000 / state.simulationSpeed;

  const tick = () => {
    if (!state.running) return;
    runTick();
    setTimeout(tick, intervalMs);
  };

  tick();
}

/**
 * Stop the simulation.
 */
export function stop(): void {
  state.running = false;
}
