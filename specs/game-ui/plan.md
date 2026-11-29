# GAME-UI — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The UI module renders HTML overlays on top of the WebGL canvas. The main menu has start and settings buttons. The HUD displays wanted stars and mission text. The minimap shows a top-down view of the tile map. The settings panel has a volume slider and mute toggle.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None. The UI uses browser DOM APIs directly.
- **Storage**: DOM elements for all UI components.
- **Testing**: Vitest contract tests with JSDOM for HTML element verification.
- **Target Platform**: Web browser with DOM support.
- **Project Type**: UI subsystem.
- **Performance Goals**: Menu render within one hundred milliseconds. Star update within one frame.
- **Constraints**: No UI library. Use vanilla HTML and CSS.
- **Scale/Scope**: Five UI components. One active mission at a time.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ui/
├── main-menu.ts          # Main menu overlay (new)
├── stars.ts              # Wanted star HUD (new)
├── minimap.ts            # Minimap canvas (new)
├── mission-text.ts       # Mission text overlay (new)
├── settings-panel.ts     # Settings overlay (new)
└── dom.ts                # Shared DOM helpers (new)
```

## Phase 1: Design

### Overlay approach

All UI elements use HTML overlays positioned with CSS absolute positioning on top of the WebGL canvas. The overlay layer sits between the canvas and the page content. This avoids rendering the UI through Three.js.

### Main menu

The menu is a full-screen overlay with a dark semi-transparent background. The start button and settings button are centered vertically with a gap between them. The menu is visible on engine load and hidden when the game starts.

### Wanted stars

The stars are five SVG icon elements positioned at the top right corner. The number of filled icons equals the wanted level. The stars update on a wanted level change event.

### Minimap

The minimap is a 2D canvas overlay at the top left corner. The canvas is twelve by twelve pixels in logical size. Each tile is rendered as a colored square. The player position is a white dot in the center.

### Mission text

The mission text is a text element at the top center of the screen. The text is white with a black background for readability. The text updates on an objective change event.

### Settings panel

The settings panel is a full-screen overlay with a semi-transparent background. The volume slider is an HTML range input. The mute toggle is an HTML checkbox. The panel opens on the settings button click and closes on the mute toggle click.

## Phase 2: Task approach

Tasks are ordered by dependency. The DOM helpers (R001, R001.1) must be created first. The menu (R001) and the stars (R002) are independent and may run in parallel. The minimap (R003), mission text (R004), and settings panel (R005) are all independent and may run in parallel.

## Complexity Tracking

None.

## Build contract

Each UI module must have a corresponding test file. UI modules must not import rendering code. The DOM elements are created once and updated on state changes.

## Production caller chain

The entry point is `src/game/ui/dom.ts`. It is called from the engine bootstrap (GAME-PLATFORM-R001). The bootstrap creates the overlay container and initializes all UI components. The wanted level system (GAME-MECHANICS-R001) updates the stars component. The mission system (GAME-MECHANICS-R007) updates the mission text component.

## Cross-repo seams

None. This spec is self-contained within the game repository.
