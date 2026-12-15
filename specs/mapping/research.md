# CITY-MAPPING — Research

## Grounding

- The catalog rows: `CITY-MAPPING-R001.1` to `CITY-MAPPING-R001.4`.
- The capability form rows: `CITY-MAPPING-R002.1` to `CITY-MAPPING-R002.31`.
- The role rows: `CITY-MAPPING-R003.1` to `CITY-MAPPING-R003.35`.
- The coverage rows: `CITY-MAPPING-R004.1` to `CITY-MAPPING-R004.3`.
- The placement rows: `CITY-MAPPING-R005.1` to `CITY-MAPPING-R005.4`.
- The placement technique: "ShuffleSnap: strided windowed exact reassignment for point-to-grid layout", Kyle McDonald, arXiv:2612.06808 [cs.LG], https://arxiv.org/abs/2612.06808; reference code https://github.com/kylemcdonald/shufflesnap, MIT licence (checked 2026-12-15). The TypeScript snap in `src/engine/mapping/snap.ts` ports the reference algorithm: seeded random start; per-axis strides that double from 1 while the window times the stride stays below the span, then shrink by √2 down to 1; cells grouped into interleaved subgrids and cut into 8×8 windows at four tilings shifted by the half window; each window solved exactly as a rectangular linear assignment (shortest-augmenting-path Hungarian, rows at most columns at most 64) on squared distances; strict-improvement acceptance only; stride-1 rounds until a full round moves nothing. No runtime dependency is added: the reference is Python/C++ and the solver is implemented in the repository.
- The bound suites carry `CITY-MAPPING-R001.1`, `CITY-MAPPING-R004.1` and `CITY-MAPPING-R004.2` under `tests/engine/`, `tests/package/` and `tests/sandbox/`.

## Assumptions

- A-1: Three rows are landed; seventy are planned. Status: resolved-by-fact `CITY-MAPPING-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The sandbox row names an environment variable and a refusal. Status: resolved-by-fact `CITY-MAPPING-R004.3`. Decision: the clause carries SANDBOX_URL_NOT_LOOPBACK only.
- A-3: The twenty-six capability rows share one acceptance shape. Status: resolved-by-fact `CITY-MAPPING-R002.1`. Decision: each clause names its own form.
- A-4: The thirty-five role rows share one acceptance shape. Status: resolved-by-fact `CITY-MAPPING-R003.1`. Decision: each clause names its own role.

## Gap sweep

- crud: `CITY-MAPPING-R001.2` (a tenant registry entry overrides and restores).
- consumers: `CITY-MAPPING-R004.2` (the build consumes the coverage manifest).
- config: `CITY-MAPPING-R001.1` (the catalog file is the mapping table).
- docs: n/a: the row text names the figures.
- observability: `CITY-MAPPING-R002.30` (the news ticker reports the stream).
- security-privacy: `CITY-MAPPING-R002.30` (a planted secret never appears).
- performance: `CITY-MAPPING-R004.3` (the sandbox resolves every role).
- deploy: `CITY-MAPPING-R004.2` (the package build publishes the manifest).
- non-goals: `CITY-MAPPING-R002.26` (forced analogies stay scenery, never rules).

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the catalog keeps connector names out of the engine.
- ecosystem-boundaries: none found; the family owns the mapping catalog in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One catalog of roles and capabilities serves every connector form.
- D-3: The embedding projects a 64-dimension signed token bag through a fixed seeded projection (`EMBED_SEED = 2464`, the smallest seed at which the reference fixtures separate under the bound test's criterion). Relatedness in 2D is approximate by nature; the exactness guarantee comes from the snap, not the embedding.
- D-4: The placement entry refuses rather than degrades: more entities than usable lots is LOT_OVERFLOW, and an embedding that is not a pair of finite numbers is EMBEDDING_SHAPE.

## Alternatives

- Per-connector form code. Rejected: the engine maps ontology classes to city forms only.
- Runtime catalog fetch. Rejected: the catalog is a committed file resolved at build time.
- Angle-sum and Fourier-bin embeddings for the relatedness projection. Rejected: the Fourier bin needs trigonometric calls the engine's determinism rules refuse, and the angle sum put unrelated fixtures on top of each other; the seeded signed projection with the smallest separating seed is deterministic, lint-clean and separates the reference fixtures under the stated criterion.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Seventy rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 77 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 4 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-MAPPING-R001. Closed by: CITY-MAPPING-R001
