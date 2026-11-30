# CITY-CAPTURE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`e2e/capture/` holds the golden-capture harness, the golden-compare logic, and the demo badge burner. `src/engine/render3d/photo.ts` holds the photo mode state machine. Reference cameras live in `e2e/cameras.json`. Approved goldens are committed in `goldens/.approved/`.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer); dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: `goldens/` directory committed to the repository
- **Testing**: Vitest suites under `tests/engine/capture/`; Playwright suites in `e2e/capture/`
- **Target Platform**: CI GPU runner for golden captures; browser for photo mode

## Golden-Capture Flow

```
CI pipeline:
  1. Mount city at seed 42 with demo source
  2. Load reference cameras from e2e/cameras.json
  3. For each camera at noon:
     a. Set camera pose
     b. Set in-game time to 12:00
     c. Render one frame
     d. Capture canvas → PNG
     e. Burn "DEMO" badge if demo mode
     f. Save to goldens/<camera>-noon.png
  4. For each camera at midnight:
     a. Set camera pose
     b. Set in-game time to 00:00
     c. Render one frame
     d. Capture canvas → PNG
     e. Burn "DEMO" badge if demo mode
     f. Save to goldens/<camera>-midnight.png
  5. Compare each golden against goldens/.approved/
  6. Fail if any diff exceeds 0.1 threshold
```

## Reference Camera Configuration

`e2e/cameras.json` defines reference cameras as a JSON array:

```json
[
  {
    "name": "dense-core",
    "position": { "x": 0, "y": 50, "z": -30 },
    "target": { "x": 0, "y": 0, "z": 0 },
    "fov": 55,
    "aspect": 16 / 9
  },
  {
    "name": "suburban-street",
    "position": { "x": 40, "y": 3, "z": 20 },
    "target": { "x": 40, "y": 2, "z": 20 },
    "fov": 70,
    "aspect": 16 / 9
  },
  {
    "name": "waterfront-canal",
    "position": { "x": -20, "y": 15, "z": 40 },
    "target": { "x": -20, "y": 0, "z": 40 },
    "fov": 60,
    "aspect": 16 / 9
  },
  {
    "name": "skyline",
    "position": { "x": 60, "y": 80, "z": -80 },
    "target": { "x": 0, "y": 0, "z": 0 },
    "fov": 45,
    "aspect": 16 / 9
  }
]
```

## Photo Mode

Photo mode is a state machine with states: `Off`, `Compose`, `Capturing`.

- **Off**: Normal city operation. Pressing `P` transitions to `Compose`.
- **Compose**: Simulation is frozen (or continues as a backdrop). Camera is free-movement (mouse drag). Exposure and time-of-day sliders adjust the render. Clicking captures.
- **Capturing**: Canvas is read, PNG is generated, file downloads. Transitions back to `Off`.

```typescript
type PhotoState = 'Off' | 'Compose' | 'Capturing';

interface PhotoState {
  state: PhotoState;
  camera: { position: THREE.Vector3; target: THREE.Vector3; fov: number };
  exposure: number;
  timeOfDay: number; // 0-24, in-game hours
}
```

## Demo Badge Burning

The badge is burned using an off-screen canvas:

```typescript
function burnBadge(canvas: HTMLCanvasElement, badge: string): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.font = '24px sans-serif';
  ctx.fillStyle = 'white';
  ctx.strokeStyle = 'black';
  ctx.lineWidth = 1;
  const textWidth = ctx.measureText(badge).width;
  const x = canvas.width - 16 - textWidth;
  const y = canvas.height - 16;
  ctx.strokeText(badge, x, y);
  ctx.fillText(badge, x, y);
}
```

## File Structure

| File | Purpose |
|---|---|
| `src/engine/render3d/photo.ts` | Photo mode state machine |
| `e2e/capture/browser.ts` | Golden capture harness |
| `e2e/capture/compare.ts` | Golden compare logic |
| `e2e/capture/badge.ts` | Demo badge burner |
| `e2e/cameras.json` | Reference camera definitions |
| `tests/engine/capture/photo.test.ts` | Photo mode tests |
| `tests/engine/capture/badge.test.ts` | Badge burning tests |
| `tests/engine/capture/compare.test.ts` | Compare logic tests |
| `goldens/` | Committed golden captures |
| `goldens/.approved/` | Approved golden references |
| `e2e/capture/golden.test.ts` | Golden capture + compare integration |
