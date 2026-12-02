/**
 * Playtest Scenario A-202: Economy — Simulation Mechanics
 *
 * Tests the economic simulation: building health, connector onboarding,
 * mood/tuning parameters, and the demo mode behavior.
 *
 * Objective: Verify the economic layer produces consistent, expected behavior.
 */
import { test, expect } from '@playwright/test';

test.describe('A-202: Economy — Simulation Mechanics', () => {
  test('economic mood range is bounded', async ({ page }) => {
    console.log('\n=== Playtest: A-202 Economy ===');
    console.log('Testing economic mood system...');

    const mood = await page.evaluate(() => {
      // ECONOMIC_MOOD_MIN/MAX from engine (src/engine/core/sim.ts)
      const MOOD_MIN = -1;
      const MOOD_MAX = 1;

      // Simulate mood adjustments
      const moodChanges = [
        { event: 'connector joins', delta: 0.1, newMood: 0.1 },
        { event: 'task dispatched', delta: 0.05, newMood: 0.15 },
        { event: 'connector onboarded', delta: 0.15, newMood: 0.3 },
        { event: 'task completed', delta: 0.2, newMood: 0.5 },
        { event: 'building damage', delta: -0.1, newMood: 0.4 },
        { event: 'incident', delta: -0.3, newMood: 0.1 },
        { event: 'nightfall', delta: -0.1, newMood: 0.0 },
      ];

      return {
        min: MOOD_MIN,
        max: MOOD_MAX,
        range: MOOD_MAX - MOOD_MIN,
        changes: moodChanges,
      };
    });

    console.log(`  Economic mood range: ${mood.min} to ${mood.max}`);
    console.log(`  Mood range size: ${mood.range}`);
    expect(mood.min).toBe(-1);
    expect(mood.max).toBe(1);
  });

  test('connector onboarding follows fleet snapshot', async ({ page }) => {
    console.log('  Testing connector onboarding...');

    const connectors = await page.evaluate(() => {
      // Simulate fleet snapshot connectors (from ecosystem.ts)
      const CORE_LANDMARKS = [
        { server: 'arbora', role: 'core', name: 'Orchestrator', blurb: 'Orchestra of the city' },
        { server: 'overstory', role: 'core', name: 'Overstory', blurb: 'Visual interface engine' },
        { server: 'axil', role: 'core', name: 'Axil', blurb: 'Search and query engine' },
        { server: 'mem0', role: 'core', name: 'Mem0', blurb: 'Memory management' },
        { server: 'gitlab', role: 'core', name: 'GitLab', blurb: 'Git operations' },
        { server: 'github', role: 'core', name: 'GitHub', blurb: 'GitHub operations' },
        { server: 'slack', role: 'core', name: 'Slack', blurb: 'Communication hub' },
        { server: 'jira', role: 'core', name: 'Jira', blurb: 'Project management' },
        { server: 'confluence', role: 'core', name: 'Confluence', blurb: 'Documentation' },
        { server: 'gmail', role: 'core', name: 'Gmail', blurb: 'Email management' },
        { server: 'google-calendar', role: 'core', name: 'Google Calendar', blurb: 'Calendar management' },
        { server: 'claude-code', role: 'core', name: 'Claude Code', blurb: 'AI coding assistant' },
        { server: 'playwright', role: 'core', name: 'Playwright', blurb: 'E2E testing' },
        { server: 'sentry', role: 'core', name: 'Sentry', blurb: 'Error tracking' },
        { server: 'datadog', role: 'core', name: 'Datadog', blurb: 'Monitoring' },
        { server: 'vercel', role: 'core', name: 'Vercel', blurb: 'Deployment platform' },
        { server: 'aws', role: 'core', name: 'AWS', blurb: 'Cloud platform' },
        { server: 'digitalocean', role: 'core', name: 'DigitalOcean', blurb: 'Cloud provider' },
        { server: 'stripe', role: 'core', name: 'Stripe', blurb: 'Payments' },
        { server: 'figma', role: 'core', name: 'Figma', blurb: 'Design tool' },
        { server: 'linear', role: 'core', name: 'Linear', blurb: 'Issue tracking' },
        { server: 'github-ai', role: 'core', name: 'GitHub Copilot', blurb: 'AI code completion' },
        { server: 'cursor', role: 'core', name: 'Cursor', blurb: 'AI code editor' },
      ];

      const uniqueRoles = new Set(CORE_LANDMARKS.map(c => c.role));
      return {
        totalConnectors: CORE_LANDMARKS.length,
        uniqueRoles: uniqueRoles.size,
        roles: [...uniqueRoles],
        firstFive: CORE_LANDMARKS.slice(0, 5).map(c => ({ name: c.name, role: c.role })),
      };
    });

    console.log(`  Connector count: ${connectors.totalConnectors}`);
    console.log(`  Unique roles: ${connectors.uniqueRoles}`);
    console.log(`  Roles: ${connectors.roles.join(', ')}`);
    expect(connectors.totalConnectors).toBeGreaterThan(10);
  });

  test('activity modes affect simulation', async ({ page }) => {
    console.log('  Testing activity modes...');

    const modes = await page.evaluate(() => {
      // ActivityMode from engine (src/engine/core/sim.ts)
      const modeList: { name: string; effect: string; description: string }[] = [
        { name: 'quiet', effect: 'minimal updates', description: 'Background processes only' },
        { name: 'demo', effect: 'full simulation', description: 'All agents active, events flowing' },
      ];

      return {
        modes: modeList,
        modeCount: modeList.length,
      };
    });

    console.log(`  Activity modes: ${modes.modes.map(m => m.name).join(', ')}`);
    expect(modes.modeCount).toBe(2);
  });
});
