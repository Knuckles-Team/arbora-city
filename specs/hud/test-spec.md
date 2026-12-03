# CITY-HUD — Test Specification

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Unit Tests

### `tests/engine/hud/prose.test.ts`
- `provenanceLabel('simulated') === 'Simulated activity'`
- `provenanceLabel('live') === 'Live from Arbora'`
- `stateLabel('idle') === 'Idle'`
- `stateLabel('traveling') === 'Traveling'`
- `stateLabel('working') === 'Working'`
- `budgetLabel(72.5) === 'Budget 73%'`
- `modeLabel('simulated') === 'Simulated'`
- `modeLabel('live') === 'Live'`
- No raw enum values reach any formatting function

### `tests/engine/hud/inspector.test.ts`
- `renderInspector(character)` shows kind, state, task, budget, mood, 6 events
- `renderInspector(building)` shows role, status, tools, rooms
- `renderInspector(removed)` shows "Entity removed"
- Back button clears selection

### `tests/engine/hud/feed.test.ts`
- 60 events render only the newest 50
- A "50 more" indicator shows when the ring overflows
- Simulated badge shows until a live event lands
- No raw invariant strings in event text

### `tests/engine/hud/statbar.test.ts`
- Stat bar renders mode, connector count, speed, time, quality
- All values are prose, not raw enums

### `tests/engine/hud/tour.test.ts`
- Tour opens on first visit
- Tour skips when "Skip" pressed
- Tour re-opens when the tour button is pressed
- Tour does not re-run in the same session

### `tests/engine/hud/legend.test.ts`
- Legend rows match the encoding table exactly
- Legend opens without pausing the simulation

### `tests/engine/hud/modeBadge.test.ts`
- Badge reads "Simulated" in simulated mode
- Badge reads "Live" in live mode
- Badge never shows "Demo" or "Normal"

### `tests/engine/hud/captions.test.ts`
- Every key from `src/engine/access/captions.json` renders a caption
- Spatial cues add directional indicators
- Captions show even when audio is muted

### `tests/engine/hud/accessibility.test.ts`
- Every panel has a `role` attribute
- Every panel has an `aria-label` attribute
- Feed has `aria-live="polite"`
- Captions have `aria-live="polite"`
- Tour has `role="dialog"` and `aria-modal="true"`

## Browser Tests

### `e2e/hud.browser.ts`
- Mount the city
- Select a building → inspect shows role, status, tools, rooms
- Select a character → inspect shows kind, state, budget, mood
- Wait for 10 events → feed shows all 10 with provenance
- Press F (feed toggle) → feed hides
- Press G (legend toggle) → legend overlays without pausing
- First visit → tour runs automatically
- Skip tour → tour does not re-run on reload
- Trigger a siren → caption bar shows the siren caption
- Mute audio → caption still shows
- Stat bar shows correct mode, connectors, time, quality
