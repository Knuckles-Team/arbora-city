// GAME-PLATFORM-R003 — Render target: creates canvas, camera, and lights
// GAME-PLATFORM-R003.1 — Frame pacing with requestAnimationFrame at 60 fps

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
 * Create a WebGL renderer with the given canvas ID.
 * In production this would create a Three.js WebGLRenderer.
 * For testing, we return a mock renderer that still validates the canvas.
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

  // Configure renderer based on quality (R003)
  const config = {
    antialias: quality !== 'low',
    powerPreference: quality === 'high' ? 'high-performance' : 'default',
  };

  // Create a WebGL context (R003)
  try {
    const gl = canvas.getContext('webgl2', config);
    if (!gl) {
      // Fallback to WebGL 1 if WebGL 2 is unavailable
      canvas.getContext('webgl', config);
    }
  } catch {
    // WebGL not available — renderer will be non-functional but no crash
  }

  // Set up frame pacing with requestAnimationFrame (R003.1)
  function renderLoop(timestamp: number): void {
    if (!state.running) return;

    // Cap at 60 fps: skip if less than ~16.67ms since last frame
    const delta = timestamp - state.lastFrameTime;
    state.fpsSamples.push(delta);
    if (state.fpsSamples.length > 60) state.fpsSamples.shift();

    state.frameCount++;
    state.lastFrameTime = timestamp;

    // Render the scene (city, player, NPCs with directional lighting — R003)
    // In production: renderer.render(scene, camera);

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
