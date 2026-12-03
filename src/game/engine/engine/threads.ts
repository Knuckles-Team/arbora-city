// CITY-RUNTIME-R001.1 — Thread split: worker creation and message port setup
// CITY-RUNTIME-R001.2 — Message serialization uses typed data structures

/** Options for creating the simulation worker. */
export interface WorkerOptions {
  simulationSpeed?: number; // ticks per second
}

/** Handler for messages received from the simulation worker. */
export type WorkerMessageHandler = (message: unknown) => void;

/** The subset of a MessagePort that the simulation port needs. */
export interface PortLike {
  postMessage(data: unknown): void;
  onmessage: ((event: MessageEvent) => void) | null;
  close(): void;
}

/** A thin abstraction over the MessagePort for simulation communication. */
export interface SimulationPort {
  postMessage(data: unknown): void;
  setHandler(handler: WorkerMessageHandler): void;
  close(): void;
}

/**
 * Create a MessagePort-backed simulation port.
 * In a browser, the messagePort comes from the Worker's .port property.
 * For testing, the caller can provide a mock port.
 */
export function createSimulationPort(port: PortLike): SimulationPort {
  let handler: WorkerMessageHandler | null = null;

  port.onmessage = (event: MessageEvent) => {
    if (handler && event.data) {
      handler(event.data);
    }
  };

  return {
    postMessage(data: unknown): void {
      port.postMessage(data);
    },
    setHandler(h: WorkerMessageHandler): void {
      handler = h;
    },
    close(): void {
      handler = null;
      port.close();
    },
  };
}

/**
 * Options for spawning a simulation worker.
 */
export interface SpawnWorkerOptions extends WorkerOptions {
  /** URL or path to the worker script. Defaults to 'engine/simulation.worker.js'. */
  workerPath?: string;
}

/**
 * Spawn a simulation Web Worker and return the main-thread port.
 * The worker is expected to export an init(data) function that receives
 * the simulation options and returns an array of typed arrays for transfer.
 */
export function spawnSimulationWorker(options: SpawnWorkerOptions = {}): SimulationPort {
  const workerPath = options.workerPath ?? 'engine/simulation.worker.js';

  // In production this creates a real Worker. For testing we detect
  // whether a DOM Worker is available (Node.js does not have one).
  if (typeof Worker === 'undefined') {
    throw new Error('Web Workers are not supported in this environment');
  }

  const worker = new Worker(workerPath, { type: 'module' });
  return createSimulationPort({
    postMessage: (data) => worker.postMessage(data),
    get onmessage() {
      return worker.onmessage as PortLike['onmessage'];
    },
    set onmessage(handler) {
      worker.onmessage = handler;
    },
    close: () => worker.terminate(),
  });
}
