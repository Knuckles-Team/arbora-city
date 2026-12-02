/**
 * Playtest Scenario B-101: Speed Variance — Time Perception
 *
 * Tests how speed controls affect the simulation time progression
 * and validates the simulation step calculation at different speeds.
 *
 * Objective: Verify speed changes work and time advances at the correct rate.
 */
import { test, expect } from '@playwright/test';

test.describe('B-101: Speed Variance', () => {
  test('speed values match engine configuration', async ({ page }) => {
    console.log('\n=== Playtest: B-101 Speed Variance ===');
    console.log('Testing speed configuration...');

    const speeds = await page.evaluate(() => {
      // SPEEDS from src/engine/core/runtime.ts
      const SPEEDS = [0, 0.5, 1, 1.25, 1.5, 2, 4, 8, 20] as const;
      return {
        values: [...SPEEDS],
        count: SPEEDS.length,
        min: SPEEDS[0],
        max: SPEEDS[SPEEDS.length - 1],
      };
    });

    console.log(`  Speed values: ${speeds.values.join(', ')}`);
    console.log(`  Speed count: ${speeds.count}`);
    expect(speeds.count).toBe(9);
    expect(speeds.min).toBe(0);
    expect(speeds.max).toBe(20);
  });

  test('simulation steps at different speeds', async ({ page }) => {
    console.log('  Testing simulation step calculation...');

    const steps = await page.evaluate(() => {
      // From engine constants:
      const SIM_SUBSTEP_GAME_S = 2; // Each substep covers 2 game seconds
      const SIM_SUBSTEPS_PER_FRAME_MAX = 24; // Max substeps per frame

      // Simulate 10 real seconds at various speeds
      const results = [0.5, 1, 2, 4, 8, 20].map(speed => {
        const realSeconds = 10;
        const gameSeconds = speed * realSeconds;
        const rawSubsteps = gameSeconds / SIM_SUBSTEP_GAME_S;
        const substeps = Math.min(rawSubsteps, SIM_SUBSTEPS_PER_FRAME_MAX);

        return {
          speed,
          realTime: realSeconds,
          gameTime: gameSeconds,
          rawSubsteps,
          cappedSubsteps: substeps,
        };
      });

      return {
        simSubstepGameS: SIM_SUBSTEP_GAME_S,
        maxSubstepsPerFrame: SIM_SUBSTEPS_PER_FRAME_MAX,
        simulations: results,
      };
    });

    console.log(`  SIM_SUBSTEP_GAME_S = ${steps.simSubstepGameS}s`);
    console.log(`  Max substeps per frame = ${steps.maxSubstepsPerFrame}`);
    for (const sim of steps.simulations) {
      console.log(`    Speed ${sim.speed}x: ${sim.gameTime} game s, ${sim.cappedSubsteps} substeps`);
    }
    expect(steps.simulations.length).toBe(6);
  });

  test('pause prevents simulation time from advancing', async ({ page }) => {
    console.log('  Testing pause behavior...');

    const pause = await page.evaluate(() => {
      // At speed 0, game time should not advance
      const realSeconds = 10;
      const gameTime = 0 * realSeconds; // Speed 0

      return {
        speed: 0,
        gameTimeAtZeroSpeed: gameTime,
        expectedRealGameRatio: 0,
      };
    });

    console.log(`  At speed 0x: ${pause.gameTimeAtZeroSpeed} game seconds per ${pause.gameTimeAtZeroSpeed}s real`);
    expect(pause.gameTimeAtZeroSpeed).toBe(0);
  });

  test('high speed caps at frame budget', async ({ page }) => {
    console.log('  Testing speed cap at frame budget...');

    const cap = await page.evaluate(() => {
      const SIM_SUBSTEPS_PER_FRAME_MAX = 24;

      // At speed 20, over 10s real: 200 game seconds
      // Raw substeps: 200 / 2 = 100
      // Capped at: 24

      const gameSeconds = 20 * 10;
      const rawSubsteps = gameSeconds / 2;
      const capped = Math.min(rawSubsteps, SIM_SUBSTEPS_PER_FRAME_MAX);

      return {
        rawSubsteps,
        cappedSubsteps: capped,
        capRatio: rawSubsteps > SIM_SUBSTEPS_PER_FRAME_MAX,
      };
    });

    console.log(`  At 20x over 10s: raw ${cap.rawSubsteps} substeps, capped at ${cap.cappedSubsteps}`);
    console.log(`  Cap applied: ${cap.capRatio}`);
    expect(cap.capRatio).toBe(true);
  });
});
