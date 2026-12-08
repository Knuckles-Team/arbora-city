// Game-shell render bootstrap: validates the canvas, asks the browser for a
// WebGL context and samples frame deltas for getFps. This file owns no scene,
// camera and no pacing policy; frame pacing is the engine's frame loop.

/** Renderer configuration. */
export interface RendererConfig {
  quality: 'low' | 'medium' | 'high';
  canvasId: string;
  width?: number;
  height?: number;
}

/** Internal renderer state. */
interface RendererState {
  canvas: HTMLCanvasElement;
  running: boolean;
  lastFrameTime: number;
  frameCount: number;
  fpsSamples: number[];
}

/**
 * Validate the canvas, create a WebGL context on it when the browser offers
 * one and start the requestAnimationFrame loop that samples frame deltas.
 * The loop measures; it neither draws nor caps frames.
 */
export function createRenderer(canvasId: string, quality: string): { ready: boolean } {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error(`Canvas element '${canvasId}' not found`);
  }

  const state: RendererState = {
    canvas,
    running: true,
    lastFrameTime: performance.now(),
    frameCount: 0,
    fpsSamples: [],
  };

  // Context options follow the quality setting.
  const config = {
    antialias: quality !== 'low',
    powerPreference: quality === 'high' ? 'high-performance' : 'default',
  };

  // Ask for a WebGL context: WebGL 2 preferred, WebGL 1 as the fallback.
  try {
    const gl = canvas.getContext('webgl2', config);
    if (!gl) {
      // Fallback to WebGL 1 if WebGL 2 is unavailable
      canvas.getContext('webgl', config);
    }
  } catch {
    // WebGL not available — renderer will be non-functional but no crash
  }

  // Start the frame-delta sampling loop.
  function renderLoop(timestamp: number): void {
    if (!state.running) return;

    // Sample the frame delta; the loop measures frames, it does not cap them.
    const delta = timestamp - state.lastFrameTime;
    state.fpsSamples.push(delta);
    if (state.fpsSamples.length > 60) state.fpsSamples.shift();

    state.frameCount++;
    state.lastFrameTime = timestamp;

    requestAnimationFrame(renderLoop);
  }

  requestAnimationFrame(renderLoop);

  return { ready: true };
}

/**
 * Get the current frames-per-second measurement.
 */
export function getFps(state: RendererState): number {
  if (state.fpsSamples.length === 0) return 0;
  const avgDelta = state.fpsSamples.reduce((a, b) => a + b, 0) / state.fpsSamples.length;
  return Math.round(1000 / avgDelta);
}

/**
 * Destroy the renderer, stopping the render loop.
 */
export function destroyRenderer(state: RendererState): void {
  state.running = false;
}
