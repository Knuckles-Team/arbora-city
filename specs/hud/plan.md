# CITY-HUD — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`src/engine/core/ui.ts` owns all HUD panels: the inspector, feed, stat bar, mode badge, legend, tour, and caption panel. Each panel is a DOM fragment rendered on the main thread. The engine's `CityHandle` interface exposes the data the HUD needs; the host mounts the HUD as a sibling to the canvas.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer); dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: browser `localStorage` for session and settings
- **Testing**: Vitest suites under `tests/engine/hud/`; Playwright suite `e2e/hud.browser.ts`
- **Target Platform**: Evergreen browsers; panels are DOM on the main thread; the minimap and effects use small 2D canvases
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: the HUD update under 1 ms per frame; the minimap draw under 0.5 ms at 10 Hz
- **Constraints**: the canvas always fills the viewport; a panel covers at most 40% of the width; no network code
- **Scale/Scope**: 33 rows, 18 panels, one overlay machine of 7 states

## HUD Panel Structure

```
HUD (fixed position overlay)
├── StatBar (horizontal bar, top)
│   ├── ModeBadge ("Simulated" | "Live")
│   ├── ConnectorCount ("7/74 online")
│   ├── Speed ("1×")
│   ├── Time ("14:30")
│   └── Quality ("Medium")
├── Inspector (positioned near selected entity, right side)
│   ├── Entity header (type, name, state, provenance)
│   ├── Character details (kind, task, budget, mood, events)
│   ├── Building details (role, status, tools, rooms)
│   └── Back/Cancel button
├── Feed (positioned bottom-left)
│   ├── Provenance badge (Simulated activity)
│   └── Event list (bounded ring of 50)
├── Legend (overlay panel, always available)
│   └── Rows from encoding table
├── Tour (overlay, first visit only)
│   ├── Step indicator (1/6)
│   ├── Highlighted target (3D landmark or UI element)
│   └── Next / Skip buttons
├── Captions (positioned bottom-right)
│   └── Up to 3 simultaneous captions
└── Tour button (top-right, re-open tour)
```

## Component Tree

The HUD is a collection of DOM fragments managed by imperative functions in `ui.ts`, not a React component tree. Each panel is a function that creates and appends a `div` with the necessary attributes, and updates it on data changes.

```
createHUD(container, handle) → {
  renderStatBar(): void,
  renderInspector(entity): void,
  renderFeed(): void,
  renderLegend(): void,
  renderTour(): void,
  renderCaptions(): void,
  show(panelName): void,
  hide(panelName): void,
  dispose(): void
}
```

## Event Wiring

- `selected` changes → `renderInspector()` updates the inspector panel
- Events land on the bus → `renderFeed()` updates the feed ring
- Mode changes → `renderModeBadge()` and `renderStatBar()` update
- Speed changes → `renderStatBar()` updates
- `CueEvent` posted → `renderCaptions()` updates the caption panel
- Tour completion → `localStorage` write to session key

## Operator-Facing Prose

All HUD text goes through formatting functions that convert raw state into operator-facing prose:

```typescript
// Raw state → operator prose
provenanceLabel(provenance: 'simulated' | 'live'): 'Simulated activity' | 'Live from Arbora'
stateLabel(state: CharacterState): 'Idle' | 'Tasked' | 'Traveling' | 'Working' | 'Committing' | 'Patrolling' | 'Sleeping'
budgetLabel(pct: number): `Budget ${Math.round(pct)}%`
modeLabel(mode: 'simulated' | 'live'): 'Simulated' | 'Live'
```

These functions are in `src/engine/core/ui.ts` and are the single source of all HUD text. Tests verify that no raw enum values reach the DOM.

## Keyboard and Screen-Reader

Each panel gets:
- `role` attribute (region, log, status, dialog as appropriate)
- `aria-label` for the panel name
- `aria-live="polite"` for the feed and captions
- `aria-live="assertive"` for the alert meter (from CITY-CONTROL-R003.3)
- `aria-modal="true"` for the tour overlay
- Visible focus ring of at least 2 px

## Test files

| File | Purpose |
|---|---|
| `src/engine/core/ui.ts` | All HUD panels, event wiring, operator-facing prose formatting |
| `tests/engine/hud/inspector.test.ts` | Inspector tests (character, building, removed entity) |
| `tests/engine/hud/feed.test.ts` | Feed ring, provenance, bounded buffer tests |
| `tests/engine/hud/statbar.test.ts` | Stat bar metrics, prose values tests |
| `tests/engine/hud/tour.test.ts` | Tour session storage, skip, re-open tests |
| `tests/engine/hud/legend.test.ts` | Legend derivation, always-available tests |
| `tests/engine/hud/modeBadge.test.ts` | Mode badge label tests |
| `tests/engine/hud/captions.test.ts` | Caption key lookup, directional, muted tests |
| `tests/engine/hud/accessibility.test.ts` | ARIA roles and names on all panels |
| `e2e/hud.browser.ts` | Browser test: full HUD integration |

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code; chat sends through `CityHandle.sendChat`.
- R-II The city is a projection of classes: pass. The HUD reads the snapshot and the encoding table.
- R-III Live and demo never mix unlabelled: pass. The mode badge and feed carry provenance.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. `OverlayMachine` (`R033`) lists its 17 edges.
- R-VIII Combat is play: pass. The event feed and scoreboard only show it.
- R-IX The city never decides; Arbora authorizes: pass. No HUD row writes to the platform.
- R-XI The simulation is deterministic: pass. The HUD reads interpolated state and writes nothing back.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/core/ui.ts            (existing panels: inspector, feed, stat bar, tour, legend, badge, captions)
src/engine/hud/mount.ts, layout.ts, overlay.ts (new)
src/engine/hud/compass.ts, reticle.ts, prompt.ts, vitals.ts, damage.ts (new)
src/engine/hud/killfeed.ts, notifications.ts, objectives.ts, stars.ts, ping.ts, scoreboard.ts (new)
src/engine/hud/minimap.ts, waypoints.ts (new)
src/engine/hud/chat.ts (new)
src/engine/hud/settings.ts, videoSettings.ts, audioSettings.ts, inputSettings.ts (new)
src/engine/hud/mainMenu.ts, pauseMenu.ts, loading.ts, incapacitated.ts, results.ts (new)
src/game/hud/, src/game/ui/      (kept implemented modules)
tests/engine/hud/                (new)
e2e/hud.browser.ts, e2e/minimap.browser.ts (new)
```

## Phase 0: Research

No unknowns. The layout rule comes from the vision: the game fills the viewport and the interface overlays it. Region placement, scrim opacity and the 40% panel width are starting values checked on a 390 by 844 and a 1280 by 720 viewport.

## Phase 1: Design

1. **Owner.** This repository; `src/engine/hud/` owns presentation.
2. **Cohesion.** Panels share the layout contract and the prose formatters; menus change with the overlay machine.
3. **Dependency direction.** The HUD reads the snapshot and settings; nothing depends on the HUD but the host page.
4. **Interface depth.** `mountHud`, `OverlayMachine.send`, `notify` and the settings `apply*` functions. `notify` has many callers by design; `OverlayMachine.send` has the menu cards and the runtime events as its callers.
5. **Special cases.** Every menu is a card over the live view; no menu has its own screen.
6. **State.** `OverlayMachine` (`R033`, 7 states, 17 edges).
7. **Environment.** Settings persist in `localStorage` key `arbora-city.settings`; no environment variable exists.

## Phase 2: Task approach

The layout contract and overlay machine first, then the always-on panels (compass, reticle, vitals, minimap), the feeds (notifications, objectives, chat, scoreboard), the settings overlay and its tabs, and the menu cards last.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- hud minimap`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

`CityPage` -> `mountHud` (`src/engine/hud/mount.ts`) -> `layoutRegions` and the render loop -> each panel's `update`. Runtime events (`Defeat`, `Finish`, `Loaded`) and menu actions -> `OverlayMachine.send` -> the matching card. Settings tabs -> `apply*` -> the renderer, audio and input modules.

## Cross-repo seams

none
