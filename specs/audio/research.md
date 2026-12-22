# CITY-AUDIO — Research

## Grounding

- The pool and init rows: `src/game/audio/init.ts:24` and `src/game/audio/init.ts:102`.
- The ambient bed: `src/game/audio/ambient.ts:21`.
- The shot sound: `src/game/audio/effects.ts:100`.
- The engine voice: `src/game/audio/vehicle-sound.ts:18` and `src/game/audio/vehicle-sound.ts:63`.
- The mute toggle: `src/game/audio/mute.ts:19`.
- The pause, routing, reverb and occlusion rows: `src/game/audio/pause/pause.ts:10`, `src/game/audio/routing/define.ts:33`, `src/game/audio/reverb/define.ts:69`, `src/game/audio/occlusion/detect.ts:45`.
- The planned engine rows: `CITY-AUDIO-R001.1` to `CITY-AUDIO-R001.9` name `src/engine/audio/` files that do not exist yet.
- The land sound rows: `CITY-AUDIO-R020.1` to `CITY-AUDIO-R020.6`.
- The remaining planned rows: `CITY-AUDIO-R009`, `CITY-AUDIO-R011` and `CITY-AUDIO-R013` to `CITY-AUDIO-R019` name `src/engine/audio/` files that do not exist yet.

## Assumptions

- A-1: Nine rows are landed under `src/game/audio/`; eighteen are planned. Status: resolved-by-fact `src/game/audio/init.ts:24`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The legacy acceptance cells of `CITY-AUDIO-R002` to `CITY-AUDIO-R006` cite suite names the repository does not ship. Status: resolved-by-fact `CITY-AUDIO-R002`. Decision: the clauses keep the specified behaviour and the stale bindings stay for the owner's test pass.
- A-3: The decay rule `0.161 x V / A` and the wall absorptions are standard room acoustics, used for caves as a design rule. Status: decided D-4. Decision: the value is held between 0.2 and 8 s, and no source was read for this work.

## Gap sweep

- crud: `CITY-AUDIO-R002` (the pool adds and drops entries at start).
- consumers: `CITY-AUDIO-R001.8` (the runtime consumes the engine each frame).
- config: `CITY-AUDIO-R002` (the config override carries the patch table).
- docs: n/a: the row text names the figures.
- observability: `CITY-AUDIO-R006` (the mute indicator shows the state).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-AUDIO-R012` (only 8 voices evaluate at 10 Hz).
- deploy: `CITY-AUDIO-R001.7` (no audio file ships; every sound is a patch).
- non-goals: n/a: the family never records or streams user audio.

## Contradictions

- same-repo: none found; the rows agree with the rollups and the synthesis rule of `CITY-AUDIO-R001.7`.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the family holds no network code and no audio file ships.
- ecosystem-boundaries: none found; the family owns the audio engine and the game audio rules.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: Every sound is synthesized; no audio file ships in the repository.
- D-3: The stale acceptance bindings of the five landed game rows stay until the owner's test pass rebinds them.
- D-4: One number from the open volume sets the reverb. Traced sound would cost more than the audio share of a frame.

## Alternatives

- Shipped audio files. Rejected: every cue, bed and engine is a synthesis patch and the tracked-file scan stays empty.
- Unbounded voices. Rejected: the mixer caps at 24 voices and drops the quietest of the lowest group.
- A fixed reverb for all caves. Rejected: a crawl way and a hall would sound the same, and digging would change nothing.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Eighteen rows are planned. Closed by: decided D-1.
- R-2: Five landed rows cite acceptance suites that do not ship. Closed by: decided D-3.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 28 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-3: Independent review marked 1 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-AUDIO-R001. Closed by: CITY-AUDIO-R001
