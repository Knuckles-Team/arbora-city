# CITY-CAPTURE — Research

## Grounding

- The camera file the harness reads: `e2e/cameras.json:1`.
- The capture harness: `e2e/capture/browser.ts:68` (openCapturePage) and `e2e/capture/browser.ts:139` (captureView).
- The luminance grid: `src/engine/capture/lumaGrid.ts:27`.
- The compare and its thresholds: `e2e/capture/compare.ts:84` and `e2e/capture/compare.ts:141`.
- The badge burner: `src/engine/capture/badge.ts:49`.
- The photo provenance check: `src/engine/render/photo.ts:418`.
- The exposure seam: `src/engine/core/fidelity.ts:396` (setExposure).
- The CI golden job and its artifact upload: `.github/workflows/ci.yml:136`.
- The golden script entry: `package.json:55` (test:golden).
- The bound browser suite: `e2e/capture/golden.browser.ts:48` (eight_captures_written).

## Assumptions

- A-1: The capture family is landed except the badge browser proof. Status: resolved-by-fact `e2e/capture/golden.browser.ts:48`. Decision: R004.4 keeps its specified clauses and its planned marker until its suite lands.
- A-2: The stale planned markers came off the rows whose bound tests exist. Status: resolved-by-fact `tests/engine/capture/compare.test.ts:12`. Decision: the markers marked tests that have since landed.

## Gap sweep

- crud: `CITY-CAPTURE-R003.4` (the regenerate flag rewrites the approved file).
- consumers: `CITY-CAPTURE-R002.6` (the browser suite consumes the harness and the compare).
- config: n/a: the page options pin the backend and the seed and the family holds no knob.
- docs: n/a: the row text and the contracts name the figures.
- observability: `CITY-CAPTURE-R003.5` (CI uploads the captures as artifacts).
- security-privacy: n/a: the family holds no private data and ships no secrets.
- performance: `CITY-CAPTURE-R002.2` (the settle wait is capped at 20 s).
- deploy: n/a: the suite runs in CI and the package ships the engine only.
- non-goals: n/a: byte equality of captures is not claimed; the grid absorbs the blend order.

## Contradictions

- same-repo: none found; the rows agree with the rollups and the constitution rule R-IV on committed assets.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; R-IV holds: no PNG file is tracked.
- ecosystem-boundaries: none found; the family owns the capture tooling in this repository only.

## Decisions

- D-1: The compare decides on grids, and the hashes are informational only.
- D-2: The stale planned markers come off the landed rows; R004.4 keeps its marker.

## Alternatives

- Byte-equal PNG goldens. Rejected: the render layer shifts a few edge pixels between loads and the grid absorbs it.
- Tracking the PNG files. Rejected: constitution rule R-IV forbids committed generated assets.
- A sha256 gate on the captures. Rejected: the hash is for information and never decides a result.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The badge browser proof is planned; its suite has not landed. Closed by: decided D-2.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 19 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- No untrue row found: the semantic deep-check and the mechanical pass over every row agree with the code; the readiness lane's closures stand.
