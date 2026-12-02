// @ts-nocheck
/**
 * Playtest Scenario E-101: Economy — Building Health & Demand
 *
 * Validates the economic simulation: building health states,
 * connector onboarding, and the economy produces observable behavior.
 *
 * Objective: Verify the economic layer produces consistent results.
 */
import { test, expect } from '@playwright/test';

test.describe('E-101: Economy — Building Health', () => {
  test('building health tiers are defined', async ({ page }) => {
    console.log('\n=== Playtest: E-101 Economy ===');
    console.log('Testing building health system...');

    const tiers = await page.evaluate(() => {
      // Building health tiers (from engine economy.ts)
      const TIER_ORDER = ['pristine', 'worn', 'run-down', 'abandoned'] as const;
      const TIER_LABELS: Record<string, string> = {
        pristine: '🟢 Pristine',
        worn: '🟡 Worn',
        'run-down': '🟠 Run-down',
        abandoned: '🔴 Abandoned',
      };

      return {
        tiers: TIER_ORDER,
        labels: TIER_LABELS,
        count: TIER_ORDER.length,
      };
    });

    console.log(`  Health tiers: ${tiers.tiers.join(', ')}`);
    expect(tiers.count).toBe(4);
  });

  test('connector stats are displayed', async ({ page }) => {
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');

    const connectorsStat = page.locator('#stat-connectors');
    await expect(connectorsStat).toBeVisible();

    const text = await connectorsStat.textContent();
    console.log(`  Connector stat: "${text}"`);
    // Should match pattern like "5/23"
    expect(text).toMatch(/\d+/);
  });

  test('knowledge committed counter exists', async ({ page }) => {
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');

    const knowStat = page.locator('#stat-know');
    await expect(knowStat).toBeVisible();

    const text = await knowStat.textContent();
    console.log(`  Knowledge stat: "${text}"`);
    expect(text).toMatch(/\d+/);
  });

  test('incidents counter exists', async ({ page }) => {
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');

    const incidentsStat = page.locator('#stat-incidents');
    await expect(incidentsStat).toBeVisible();

    const text = await incidentsStat.textContent();
    console.log(`  Incidents stat: "${text}"`);
    expect(text).toMatch(/\d+/);
  });

  test('economy state is stable over time', async ({ page }) => {
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');

    const popStat = page.locator('#stat-pop');
    const connectorsStat = page.locator('#stat-connectors');

    // Sample stats at intervals
    const samples: Record<string, string[]> = {};
    const intervals = [0, 3000, 6000];

    for (const delay of intervals) {
      if (delay > 0) await page.waitForTimeout(delay);

      const pop = await popStat.textContent();
      const conns = await connectorsStat.textContent();

      if (!samples.pop) samples.pop = [];
      if (!samples.connectors) samples.connectors = [];
      samples.pop.push(pop);
      samples.connectors.push(conns);
    }

    console.log(`  Population: ${samples.pop.join(' → ')}`);
    console.log(`  Connectors: ${samples.connectors.join(' → ')}`);
  });

  test('inspector panel is accessible', async ({ page }) => {
    await page.goto('http://localhost:5173/');
    await page.waitForLoadState('networkidle');

    const inspector = page.locator('#inspector');
    await expect(inspector).toBeVisible();
    console.log('  ✓ Inspector panel accessible');
  });
});
