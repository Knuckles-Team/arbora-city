# CITY-HUD — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`src/engine/core/ui.ts` owns all HUD panels: the inspector, feed, stat bar, mode badge, legend, tour, and caption panel. Each panel is a DOM fragment rendered on the main thread. The engine's `CityHandle` interface exposes the data the HUD needs; the host mounts the HUD as a sibling to the canvas.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer); dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: browser `localStorage` for session and settings
- **Testing**: Vitest suites under `tests/engine/hud/`; Playwright suite `e2e/hud.browser.ts`
- **Target Platform**: Evergreen browsers; panels are DOM on the main thread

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

## File Structure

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
