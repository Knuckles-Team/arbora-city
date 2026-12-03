# CITY-CAPTURE — Test Specification

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Unit Tests

### `tests/engine/capture/photo.test.ts`
- Photo mode transitions: Off → Compose (press P), Compose → Capturing (click), Capturing → Off (after capture)
- Photo mode freezes simulation during capture
- Camera is free-movement in Compose mode
- Exposure slider adjusts brightness
- Time-of-day slider adjusts lighting
- Captured PNG has long side ≤ 4096 px
- Demo mode burns "DEMO" badge
- Live mode does not burn badge

### `tests/engine/capture/badge.test.ts`
- `burnBadge(canvas, "DEMO")` writes "DEMO" at lower-right corner
- Badge is 24px sans-serif white with 1px black outline
- Badge is 16px from right and bottom edges
- Badge text is part of the pixel data (not overlay)
- Live mode does not burn badge

### `tests/engine/capture/compare.test.ts`
- `compareGoldens(goldens, approved)` returns `{ pass: true }` when all match
- `compareGoldens(goldens, approved)` returns `{ pass: false, diffs: [...] }` when any differ
- 0.1 threshold: a 5% pixel diff passes, a 15% pixel diff fails
- `--regenerate` flag rewrites approved directory
- Diff report includes number of differing pixels and max delta

## Browser Tests

### `e2e/capture/golden.test.ts`
- Mount city at seed 42 with demo source
- Capture all 4 reference cameras at noon → 4 PNGs saved
- Capture all 4 reference cameras at midnight → 4 PNGs saved
- All 8 goldens have DEMO badge burned in
- All goldens are compared against approved
- No diffs exceed 0.1 threshold
- Running twice produces identical goldens (deterministic)
