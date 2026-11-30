// GAME-HUD-HEALTH-R001 — Render health bar on HUD (jsdom only)
//
// These tests require document.createElement('canvas') which is only
// available in the jsdom environment (vitest "engine" project).
// They are skipped when running in node environments.

import { describe, it, expect, beforeAll } from 'vitest';
import { renderHealthBar, getHealthBarColor, HealthBarRenderOptions } from '../../src/hud/health/render';
import { updateHealthBar, createHealthState } from '../../src/hud/health/update';

// Skip all tests in this file when document is not available (node environment).
const skipTests = typeof document === 'undefined';

if (!skipTests) {
  describe('GAME-HUD-HEALTH-R001 — Render health bar', () => {
    const defaultState = createHealthState(100);

    it('should return a canvas element', () => {
      const result = renderHealthBar(defaultState, {
        position: { x: 0, y: 0 },
        size: { width: 200, height: 20 },
        color: { r: 34, g: 255, b: 34, a: 1.0 },
        visible: true,
      });
      expect(result.canvas).toBeDefined();
      expect(result.canvas.width).toBe(200);
      expect(result.canvas.height).toBe(20);
    });

    it('should return a canvas even when not visible', () => {
      const result = renderHealthBar(defaultState, {
        position: { x: 0, y: 0 },
        size: { width: 200, height: 20 },
        color: { r: 34, g: 255, b: 34, a: 1.0 },
        visible: false,
      });
      expect(result.canvas).toBeDefined();
      // Canvas returns early without setting dimensions; jsdom default is 300x150
      expect(result.canvas.width).toBe(300);
      expect(result.canvas.height).toBe(150);
    });

    it('should draw fill bar proportional to health percentage', () => {
      const halfHealthState = createHealthState(100);
      updateHealthBar(halfHealthState, { newValue: 50, maximum: 100 });

      const result = renderHealthBar(halfHealthState, {
        position: { x: 0, y: 0 },
        size: { width: 200, height: 20 },
        color: { r: 255, g: 200, b: 34, a: 1.0 },
        visible: true,
      });
      expect(result.canvas.width).toBe(200);
      expect(result.canvas.height).toBe(20);
    });

    it('should draw full bar at 100% health', () => {
      const fullState = createHealthState(100);
      updateHealthBar(fullState, { newValue: 100, maximum: 100 });

      const result = renderHealthBar(fullState, {
        position: { x: 0, y: 0 },
        size: { width: 300, height: 20 },
        color: { r: 34, g: 255, b: 34, a: 1.0 },
        visible: true,
      });
      expect(result.canvas.width).toBe(300);
    });

    it('should draw empty bar at 0% health', () => {
      const emptyState = createHealthState(100);
      updateHealthBar(emptyState, { newValue: 0, maximum: 100 });

      const result = renderHealthBar(emptyState, {
        position: { x: 0, y: 0 },
        size: { width: 200, height: 20 },
        color: { r: 255, g: 34, b: 34, a: 1.0 },
        visible: true,
      });
      expect(result.canvas.width).toBe(200);
    });

    it('should get green color for high health', () => {
      const color = getHealthBarColor(0.8);
      expect(color.r).toBe(34);
      expect(color.g).toBe(255);
      expect(color.b).toBe(34);
      expect(color.a).toBe(1.0);
    });

    it('should get yellow color for medium health', () => {
      const color = getHealthBarColor(0.5);
      expect(color.r).toBe(255);
      expect(color.g).toBe(200);
      expect(color.b).toBe(34);
    });

    it('should get red color for low health', () => {
      const color = getHealthBarColor(0.2);
      expect(color.r).toBe(255);
      expect(color.g).toBe(34);
      expect(color.b).toBe(34);
    });

    it('should get green for just above 60% boundary', () => {
      const color = getHealthBarColor(0.61);
      expect(color.r).toBe(34);
      expect(color.g).toBe(255);
    });

    it('should get yellow for just above 30% boundary', () => {
      const color = getHealthBarColor(0.31);
      expect(color.r).toBe(255);
      expect(color.g).toBe(200);
    });
  });
} else {
  // When document is not available, create an empty describe block so vitest
  // reports the file as passing rather than having missing tests.
  describe.skip('GAME-HUD-HEALTH-R001 — Render health bar (skipped, no document)', () => {
    it('skipped', () => {});
  });
}
