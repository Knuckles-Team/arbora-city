// CITY-RUNTIME-R001.5 — Canvas setup for the WebGL renderer

/**
 * Create and configure the game canvas element.
 * This function can be called before the bootstrap to ensure
 * the canvas exists in the DOM.
 */
export function createGameCanvas(id: string, width?: number, height?: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.id = id;
  canvas.width = width ?? window.innerWidth;
  canvas.height = height ?? window.innerHeight;
  canvas.style.display = 'block';
  canvas.style.margin = '0';
  canvas.style.padding = '0';
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.zIndex = '0';

  // Append to body if not already in the DOM
  if (!canvas.parentElement) {
    document.body.appendChild(canvas);
  }

  return canvas;
}

/**
 * Get the existing canvas element by ID.
 * Throws if the element is not found or is not a canvas.
 */
export function getCanvasElement(id: string): HTMLCanvasElement {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Canvas element '${id}' not found`);
  }
  if (el.tagName !== 'CANVAS') {
    throw new Error(`Element '${id}' is not a <canvas>`);
  }
  return el as HTMLCanvasElement;
}
