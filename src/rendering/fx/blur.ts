// GAME-RENDERING-FX-R002 — Motion blur effect
// Apply motion blur based on camera velocity.

/**
 * Apply motion blur to a pixel based on camera velocity and previous frame.
 * @param currentR - Current frame red.
 * @param currentG - Current frame green.
 * @param currentB - Current frame blue.
 * @param prevR - Previous frame red.
 * @param prevG - Previous frame green.
 * @param prevB - Previous frame blue.
 * @param velocity - Camera velocity magnitude (0-1).
 * @returns Motion-blurred RGB.
 */
export function applyMotionBlurEffect(
  currentR: number,
  currentG: number,
  currentB: number,
  prevR: number,
  prevG: number,
  prevB: number,
  velocity: number,
): [number, number, number] {
  const blurAmount = clamp(velocity, 0, 1);

  if (blurAmount === 0) return [currentR, currentG, currentB];

  return [
    clamp(Math.round(currentR * (1 - blurAmount) + prevR * blurAmount), 0, 255),
    clamp(Math.round(currentG * (1 - blurAmount) + prevG * blurAmount), 0, 255),
    clamp(Math.round(currentB * (1 - blurAmount) + prevB * blurAmount), 0, 255),
  ];
}

/**
 * Apply motion blur to a full pixel buffer using a previous buffer.
 * @param current - Current frame RGBA buffer.
 * @param previous - Previous frame RGBA buffer.
 * @param velocity - Camera velocity (0-1).
 * @returns Blurred RGBA buffer.
 */
export function applyMotionBlurToBuffer(
  current: Uint8Array,
  previous: Uint8Array,
  velocity: number,
): Uint8Array {
  const output = new Uint8Array(current.length);
  if (previous.length !== current.length) return output;

  const blurAmount = clamp(velocity, 0, 1);

  for (let i = 0; i < current.length; i += 4) {
    output[i] = clamp(Math.round(current[i] * (1 - blurAmount) + previous[i] * blurAmount), 0, 255);
    output[i + 1] = clamp(Math.round(current[i + 1] * (1 - blurAmount) + previous[i + 1] * blurAmount), 0, 255);
    output[i + 2] = clamp(Math.round(current[i + 2] * (1 - blurAmount) + previous[i + 2] * blurAmount), 0, 255);
    output[i + 3] = current[i + 3];
  }

  return output;
}

/**
 * Simulate camera velocity from rotation delta.
 * @param rotX - X rotation change per frame.
 * @param rotY - Y rotation change per frame.
 * @returns Velocity magnitude (0-1).
 */
export function velocityFromRotationDelta(rotX: number, rotY: number): number {
  const scale = 0.001;
  return Math.sqrt(rotX * rotX + rotY * rotY) * scale;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
