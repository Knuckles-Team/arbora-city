// GAME-RENDERING-MOTIONBLUR-R002 — Motion vector calculation
// spec: GAME-RENDERING-MOTIONBLUR-R002

/** Motion vector for a pixel. */
export interface MotionVector {
  /** Horizontal offset (pixels). */
  dx: number;
  /** Vertical offset (pixels). */
  dy: number;
  /** Magnitude of the motion vector. */
  magnitude: number;
}

/** Camera motion state. */
export interface CameraMotion {
  /** Rotation delta X (radians per frame). */
  rotDeltaX: number;
  /** Rotation delta Y (radians per frame). */
  rotDeltaY: number;
  /** Position delta X (world units per frame). */
  posDeltaX: number;
  /** Position delta Y (world units per frame). */
  posDeltaY: number;
  /** Position delta Z (world units per frame). */
  posDeltaZ: number;
  /** FOV (field of view) in radians. */
  fov: number;
  /** Render height in pixels. */
  height: number;
}

/**
 * Calculate motion vectors for each pixel based on camera movement.
 * @param cameraMotion - Current camera motion state.
 * @param width - Render width in pixels.
 * @param height - Render height in pixels.
 * @returns Array of motion vectors, one per pixel.
 */
export function calculateMotionVectors(
  cameraMotion: CameraMotion,
  width: number,
  height: number,
): Float32Array {
  const totalPixels = width * height;
  const vectors = new Float32Array(totalPixels * 2); // dx, dy interleaved

  const focalLength = height / (2 * Math.tan(cameraMotion.fov / 2));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 2;

      // Normalized device coordinates (-1 to 1)
      const ndcX = (2 * x - width) / width;
      const ndcY = -(2 * y - height) / height;

      // Screen-space motion from rotation
      const screenRotX = cameraMotion.rotDeltaY * ndcX * height;
      const screenRotY = cameraMotion.rotDeltaX * ndcY * height;

      // Positional offset (parallax approximation)
      const parallaxX = cameraMotion.posDeltaX * focalLength / (focalLength + cameraMotion.posDeltaZ * 0.01);
      const parallaxY = cameraMotion.posDeltaY * focalLength / (focalLength + cameraMotion.posDeltaZ * 0.01);

      const dx = screenRotX + parallaxX;
      const dy = screenRotY + parallaxY;
      const magnitude = Math.sqrt(dx * dx + dy * dy);

      vectors[idx] = dx;
      vectors[idx + 1] = dy;

      // Store magnitude in every Nth entry for lookup
      if (x % 16 === 0 && y % 16 === 0) {
        vectors[idx] = Math.min(magnitude, 100);
      }
    }
  }

  return vectors;
}

/**
 * Calculate a single motion magnitude from camera rotation delta.
 * @param rotX - X rotation change per frame.
 * @param rotY - Y rotation change per frame.
 * @param height - Render height.
 * @returns Motion magnitude.
 */
export function calculateMotionMagnitude(
  rotX: number,
  rotY: number,
  height: number,
): number {
  const rotScale = height * 0.001;
  const rotComponent = Math.sqrt(rotX * rotX + rotY * rotY) * rotScale;
  return rotComponent;
}

/**
 * Get motion vector at a specific screen coordinate.
 * @param vectors - Motion vector buffer.
 * @param width - Buffer width.
 * @param x - X coordinate.
 * @param y - Y coordinate.
 * @returns Motion vector, or {0,0} if out of bounds.
 */
export function getMotionVectorAt(
  vectors: Float32Array,
  width: number,
  x: number,
  y: number,
): MotionVector {
  if (x < 0 || x >= width || y < 0 || y >= vectors.length / 2) {
    return { dx: 0, dy: 0, magnitude: 0 };
  }

  const idx = (y * width + x) * 2;
  const dx = vectors[idx];
  const dy = vectors[idx + 1];

  return { dx, dy, magnitude: Math.sqrt(dx * dx + dy * dy) };
}
