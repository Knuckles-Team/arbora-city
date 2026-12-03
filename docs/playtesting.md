# Playtesting Framework — Using Arbora Dev Sandbox with MCP for Game Design Research

**Date:** 2026-12-02  
**Status:** Initial investigation and framework  
**Method:** Arbora dev sandbox with WebMCP enabled → Playwright browser automation → Game design decisions derived from observations

---

## 1. Architecture Overview

The Arbora City engine is designed as a **plugin** that can run in two modes:

| Mode | Connection | Data Source | Use Case |
|------|-----------|-------------|----------|
| **SIMULATED** | None (standalone) | Bundled fleet snapshot | Demo, offline playtesting, automated tests |
| **LIVE** | HTTP to Arbora (`/api/apps/city/fleet`, `/api/apps/city/status`) | Real Arbora fleet state | Production, live ecosystem visualization |

The sandbox mode (`isCitySandbox()`) enables additional debugging controls when `VITE_CITY_SANDBOX=1` on a loopback host.

### Dev Sandbox Setup

```bash
# 1. Start Arbora dev server (MCP + REST + A2A on port 8000, UI on 8080)
cd /home/genius/Workspace/arbora/arbora
ARBORA_AUTH_MODE=local EUNOMIA_TYPE=embedded docker compose up -d

# 2. Build the city engine
cd /home/genius/Workspace/arbora-city
VITE_CITY_SANDBOX=1 pnpm run build

# 3. Serve the embed page (debug mode)
npx vite preview --port 5173 --strict-port

# 4. Open playtesting URL
# SIMULATED mode (no Arbora needed):
#   http://localhost:5173/?mode=simulated&seed=42&quality=medium
# LIVE mode (connects to local Arbora):
#   http://localhost:5173/?mode=live&seed=42&quality=medium
```

---

## 2. Playtesting Approach

### 2.1 Automated Playtesting via Playwright

The existing Playwright infrastructure (`tests/arch-proto-browser/`) can be extended for playtesting:

```typescript
import { test, expect } from '@playwright/test';

test('playtest: dispatch task and observe', async ({ page }) => {
  await page.goto('http://localhost:5173/?mode=simulated&seed=42');
  
  // Click dispatch button
  await page.click('[aria-label="Dispatch a task"]');
  
  // Observe agent movement, tool call, knowledge commit
  await page.waitForSelector('#feed-list .ce-feed-item', { timeout: 5000 });
  
  // Check population changed
  const stats = await page.locator('.ce-stat').allTextContents();
  console.log('Stats:', stats);
});
```

### 2.2 MCP-Driven Playtesting (Arbora Fleet Integration)

The city engine has an ecosystem mirror (`ecosystemMirror.ts`) that:
1. Polls Arbora at `/api/apps/city/fleet` every 3 seconds
2. Diffs against previous state
3. Emits `EcosystemEvent` (connector-create, connector-update, connector-destroy, landmark-update)
4. Applies changes to city simulation via `applyToCity()`

For playtesting, we can use the Arbora MCP server to:
- **Create/destroy connectors** → observe city reaction (new buildings, events)
- **Modify landmark status** → observe online/offline visual changes
- **Fleet state changes** → observe ecosystem mirroring

```bash
# Use Arbora MCP to simulate events
# MCP op: fleet.call, server: vector-mcp, tool: upsert
# This would create a new connector, which the city picks up on next poll
```

### 2.3 Debug Mode Controls

When sandbox mode is enabled, the city exposes additional debugging hooks:

| Control | Description | Playtesting Use |
|---------|-------------|-----------------|
| Speed buttons (0x, 1x, 2x, 4x) | Simulation speed control | Test fast-forward scenarios |
| Dispatch Task button | Forces agent task assignment | Test task flow (assign → travel → tool call → commit → idle) |
| Onboard Connector button | Adds a new connector building | Test ecosystem growth |
| Keyboard: `d` | Dispatch task | Automated task dispatch |
| Keyboard: `f` | Fullscreen | Capture clean screenshots |
| Keyboard: `Escape` | Dismiss instructions | Clean state for testing |
| `?hud=perf` | Performance debug overlay | Test frame budget compliance |

---

## 3. Game Design Decisions to Validate

### 3.1 Scale-Related Decisions

| Decision | Why Playtesting Needed | How to Test |
|----------|----------------------|-------------|
| **Planet generation time** | 500ms vs 5s vs 30s changes player perception | Generate N planets, measure time, ask "acceptable?" |
| **Galaxy star count** | 10K vs 50K vs 100K affects visual density | Render at each scale, compare visual clarity |
| **Ship LOD levels** | Need to determine at what distance LODs kick in | Fly a ship, note when LOD change is/isn't noticeable |
| **Asset scale hierarchy** | How does a motorcycle ship compare to a mothership visually? | Build ships of each scale, compare side by side |

### 3.2 Game Play Decisions

| Decision | Why Playtesting Needed | How to Test |
|----------|----------------------|-------------|
| **Warp visual effects** | Star streaking vs. normal space changes feel | Toggle warp visuals, note player preference |
| **Space navigation input** | Keyboard vs. mouse vs. hybrid | Test each input mode for different tasks |
| **Ship physics model** | Arcade vs. realistic feels different | Fly ships with different physics, compare |
| **Interior ship simulation** | How much interior detail matters? | Test with/without interior, ask players |

### 3.3 Economy Decisions

| Decision | Why Playtesting Needed | How to Test |
|----------|----------------------|-------------|
| **Economy tick responsiveness** | 10Hz is the budget, but feels different at 1000 vs 5000 buildings | Run at different scales, note visual smoothness |
| **Building economic health feedback** | Do color changes (green→red) communicate enough? | Test with colorblind users, note clarity |
| **Demand marker timing** | How long should ghost buildings persist before construction? | Test at different speeds, note impatience |

### 3.4 Network/Multiplayer Decisions

| Decision | Why Playtesting Needed | How to Test |
|----------|----------------------|-------------|
| **Event deduplication** | 16.7% dedup ratio seems high; is that acceptable? | Observe duplicate events in feed |
| **Travel completion without server validation** | Player trust vs. security balance | Test with simulated network latency |
| **Cross-region latency impact** | 200ms RTT affects different features differently | Simulate with network throttling |

---

## 4. Playtesting Framework

### 4.1 Playtest Session Template

```typescript
import { test, expect } from '@playwright/test';

test.describe('Playtest Session — {scenario}', () => {
  test('setup: load city at {quality}', async ({ page }) => {
    await page.goto(`/?mode=simulated&seed=${seed}&quality=${quality}`);
    await page.waitForSelector('#booting', { state: 'detached' });
    await expect(page.locator('.city-engine')).toBeVisible();
  });

  test('measure: frame time under load', async ({ page }) => {
    // Play through scenario...
    // Then measure frame time
  });

  test('observe: feed events', async ({ page }) => {
    const events = await page.locator('#feed-list .ce-feed-item').allTextContents();
    // Analyze event types, timing, clarity
  });

  test('evaluate: visual clarity', async ({ page }) => {
    // Screenshot at key moments for visual review
  });
});
```

### 4.2 Playtest Scenarios

1. **Scenario: First Boot**
   - Load at quality=low, quality=medium, quality=high
   - Note: boot time, instruction clarity, visual appeal

2. **Scenario: Task Flow**
   - Dispatch 5 tasks
   - Note: visual flow (agent moves → works → returns → idle)
   - Note: feed event clarity

3. **Scenario: Speed Variance**
   - Run at 0x, 1x, 2x, 4x
   - Note: which speeds feel natural vs. broken

4. **Scenario: Ecosystem Growth**
   - Onboard 3 connectors
   - Note: construction animation clarity

5. **Scenario: Performance Stress**
   - Max quality + max buildings
   - Note: frame time, memory, lag

---

## 5. Integrating with Arbora MCP

### 5.1 Fleet State Change Events

The city ecosystem mirror polls every 3 seconds. To trigger playtest scenarios:

```bash
# Trigger a new connector to appear in the city
# This is done through the Arbora MCP fleet API
# On the next poll cycle, the city sees a new connector and builds it

# Example: Add a new connector
arbora ask intent="Add a new connector to the fleet"

# The city's ecosystem mirror detects:
# - connector-create event
# - Places building at next available plot
# - Shows construction animation
# - Adds to activity feed
```

### 5.2 Landmark Status Changes

```bash
# Simulate a landmark going offline
# The city's ecosystem mirror detects:
# - landmark-update event
# - Building flashes, shows offline
# - Activity feed shows disconnected event
```

### 5.3 Observing Results

The city's UI provides:
- **Activity feed**: Real-time event stream with typed events
- **Population panel**: Live agent states
- **Inspector**: Click any entity to see full state
- **HUD**: Mode badge, stats, FPS counter
- **Top bar**: Clock, speed controls, mode badge

These are all automated-testable via Playwright selectors.

---

## 6. Lessons Learned from Automated Prototyping

### Validated Architectural Decisions (197 tests)

| Category | Decisions Validated | Tests |
|----------|-------------------|-------|
| Economy | 10Hz budget holds at 1000 buildings | 6 tests |
| Economy | Breaking point at ~8000-12000 buildings | 6 tests |
| Economy | Lazy sim (2% active) = 2500× faster | 6 tests |
| Terrain | 50 terrains < 500ms (default) | 7 tests |
| Terrain | 256×256 = 1.4s for 50 terrains | 7 tests |
| Compression | Structured data: 2-5× better | 11 tests |
| Compression | Delta payloads: < 15% of full | 11 tests |
| Network | 500 colonies @ 10Hz: ~1 MB/s | 10 tests |
| Network | Dedup: 16.7% removes duplicates | 10 tests |
| Planet Gen | 50 × 500 colonies < 2 GB | 7 tests |
| GPU | WebGL1, ANGLE instancing pass | 25 tests |
| GPU | 10K triangle draws in < 5s | 25 tests |

### Game Design Decisions Still Need Playtesting

These are **not** engineering problems — they're UX/game design problems that require human perception:

| Decision | Category | Playtesting Needed |
|----------|----------|-------------------|
| A-102: Galaxy star count | Visual density | Visual comparison at 10K/50K/100K |
| A-103: Planet mesh resolution | Visual clarity | Surface view at different resolutions |
| A-107: Space navigation input | UX feel | Keyboard vs. mouse testing |
| A-202: Ship LOD levels | Visual quality | Fly at different speeds/directions |
| A-203: Interior simulation scope | Gameplay depth | Play with/without interior |
| A-204: Multiplayer conflict | Game balance | Test in multiplayer scenarios |
| A-208: Asset scale hierarchy | Visual consistency | Compare motorcycle vs. mothership |

---

## 7. Next Steps for Playtesting

1. **Start Arbora dev server** with MCP enabled on local port 8000
2. **Build city engine** with `VITE_CITY_SANDBOX=1`
3. **Run Playwright playtest scenarios** against the dev build
4. **Capture observations** in structured playtest reports
5. **Derive game design decisions** from playtest results
6. **Update specs** with playtest findings
7. **Iterate**: refine game based on playtest results

### Playtesting Skill Structure

The playtesting skill should document:
- Setup instructions for dev sandbox
- Playtest scenario templates
- Observation recording format
- Decision derivation methodology
- Integration with Arbora MCP for live testing
- Automated playtest scripts (Playwright-based)
