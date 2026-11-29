// GAME-RENDERING-AA-R002 — AA application
// Apply the selected anti-aliasing to the rendered image.

import { getAAType, AAType } from './type.js';

/**
 * Apply the selected anti-aliasing method to the render target.
 * Simulates the full-screen post-process step that smoothes jagged edges.
 * @param width - Render target width.
 * @param height - Render target height.
 * @returns The processed pixel data as a typed array.
 */
export function applyAA(width: number, height: number): Uint8Array {
  const config = getAAType();

  // Validate dimensions
  if (width <= 0 || height <= 0) {
    return new Uint8Array(0);
  }

  const totalPixels = width * height * 4; // RGBA
  const pixelData = new Uint8Array(totalPixels);

  switch (config.type) {
    case AAType.None:
      // No AA: copy source data as-is (identity pass)
      for (let i = 0; i < totalPixels; i += 4) {
        pixelData[i] = 128;
        pixelData[i + 1] = 128;
        pixelData[i + 2] = 128;
        pixelData[i + 3] = 255;
      }
      break;

    case AAType.MSAA:
      // MSAA: average neighboring samples to reduce aliasing
      msaaPass(pixelData, width, height, config.samples);
      break;

    case AAType.FXAA:
      // FXAA: chroma-aware edge detection and blur
      fxaaPass(pixelData, width, height);
      break;

    case AAType.SMAA:
      // SMAA: edge detection then area-based blending
      smaaPass(pixelData, width, height);
      break;

    default:
      // Fallback: identity pass
      for (let i = 0; i < totalPixels; i += 4) {
        pixelData[i] = 128;
        pixelData[i + 1] = 128;
        pixelData[i + 2] = 128;
        pixelData[i + 3] = 255;
      }
      break;
  }

  return pixelData;
}

/**
 * MSAA pass: blend neighboring pixel samples.
 * @param output - Output buffer.
 * @param width - Framebuffer width.
 * @param height - Framebuffer height.
 * @param samples - Number of MSAA samples.
 */
function msaaPass(
  output: Uint8Array,
  width: number,
  height: number,
  samples: number,
): void {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let rSum = 0, gSum = 0, bSum = 0, aSum = 0;
      const count = Math.min(samples, 4);
      for (let sy = 0; sy < count; sy++) {
        for (let sx = 0; sx < count; sx++) {
          const nx = Math.min(x + sx - 1, width - 1);
          const ny = Math.min(y + sy - 1, height - 1);
          const idx = (ny * width + nx) * 4;
          rSum += output[idx] || 128;
          gSum += output[idx + 1] || 128;
          bSum += output[idx + 2] || 128;
          aSum += output[idx + 3] || 255;
        }
      }
      const scale = count * count;
      const idx = (y * width + x) * 4;
      output[idx] = Math.round(rSum / scale);
      output[idx + 1] = Math.round(gSum / scale);
      output[idx + 2] = Math.round(bSum / scale);
      output[idx + 3] = Math.round(aSum / scale);
    }
  }
}

/**
 * FXAA pass: chroma-aware edge detection and filtering.
 * @param output - Output buffer.
 * @param width - Framebuffer width.
 * @param height - Framebuffer height.
 */
function fxaaPass(output: Uint8Array, width: number, height: number): void {
  const copy = new Uint8Array(output);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      // Sample 4-neighbors (cross pattern)
      const top = (idx - width * 4);
      const bottom = (idx + width * 4);
      const left = idx - 4;
      const right = idx + 4;

      const avg = (color: number) =>
        (copy[top + color] + copy[bottom + color] + copy[left + color] + copy[right + color]) / 4;

      const center = [copy[idx], copy[idx + 1], copy[idx + 2]];

      // Compute luma gradient
      const luma = (c: number) => 0.299 * c;
      const lC = luma(center[0]);
      const lN = luma(copy[top]);
      const lS = luma(copy[bottom]);
      const lW = luma(copy[left]);
      const lE = luma(copy[right]);

      const grad = Math.max(
        Math.abs(lN + lS - 2 * lC),
        Math.abs(lW + lE - 2 * lC),
      );

      if (grad > 8) {
        // Smooth: blend center with average neighbor
        output[idx] = Math.round(0.5 * center[0] + 0.5 * avg(0));
        output[idx + 1] = Math.round(0.5 * center[1] + 0.5 * avg(1));
        output[idx + 2] = Math.round(0.5 * center[2] + 0.5 * avg(2));
      }
      // Preserve alpha
      output[idx + 3] = copy[idx + 3];
    }
  }
}

/**
 * SMAA pass: edge detection with area blending.
 * @param output - Output buffer.
 * @param width - Framebuffer width.
 * @param height - Framebuffer height.
 */
function smaaPass(output: Uint8Array, width: number, height: number): void {
  const copy = new Uint8Array(output);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      // 8-connected edge detection
      const neighbors: number[] = [];
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const ni = ((y + dy) * width + (x + dx)) * 4;
          const gray = 0.299 * copy[ni] + 0.587 * copy[ni + 1] + 0.114 * copy[ni + 2];
          neighbors.push(gray);
        }
      }
      const centerGray =
        0.299 * copy[idx] + 0.587 * copy[idx + 1] + 0.114 * copy[idx + 2];
      let edge = 0;
      for (const n of neighbors) {
        edge += Math.abs(centerGray - n);
      }

      if (edge > 10) {
        // Blend with average of neighbors
        const avgR =
          neighbors.reduce((s, _n, i) => s + (copy[((Math.floor(i / 3)) * width + ((i % 3) + y - 1)) * 4] || 0), 0) / neighbors.length;
        const avgG =
          neighbors.reduce((s, _n, i) => s + (copy[((Math.floor(i / 3)) * width + ((i % 3) + y - 1)) * 4 + 1] || 0), 0) / neighbors.length;
        const avgB =
          neighbors.reduce((s, _n, i) => s + (copy[((Math.floor(i / 3)) * width + ((i % 3) + y - 1)) * 4 + 2] || 0), 0) / neighbors.length;
        output[idx] = Math.round(0.6 * copy[idx] + 0.4 * avgR);
        output[idx + 1] = Math.round(0.6 * copy[idx + 1] + 0.4 * avgG);
        output[idx + 2] = Math.round(0.6 * copy[idx + 2] + 0.4 * avgB);
      }
      output[idx + 3] = copy[idx + 3];
    }
  }
}
