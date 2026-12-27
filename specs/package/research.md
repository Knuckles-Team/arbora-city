# CITY-PACKAGE research

Findings that support decisions in plan.md, in this platform's terms.

## The GLB guarantee starts at a boundary commit

Question: the extraction promised that no GLB is committed anywhere in the
imported history. The merge `9695d54` of the `city` branch brought GLB files
into history in commits `cc33668` and `c0b103f`. How is the rule kept?

Resolution: `CITY-PACKAGE-R002.1` now states what is true and enforceable.
No GLB is tracked at `HEAD`, and no commit on `main` after the declared
boundary commit `9695d54` adds one. A history rewrite of a published
repository was rejected: it changes every commit id after the rewrite point,
breaks open pull requests and every consumer's clone, and the spec rows and
trailers cite commit ids. The kit is a CI-built artifact, so the files stay
out of the tree and the history cost is paid once.

Consequences: `tests/package/extraction.test.ts` checks the tree and the range
`9695d54..HEAD`; the CI job `kit-artifacts-untracked` checks the tree on every
push.

## Upstream projects need a registry, not only vendored copies

Question: `CITY-PACKAGE-R005` covers reference code copied into `third_party/`. Physics, navigation and asset tools now enter as npm packages, pinned tools and authoring applications. Where are their licences and tiers checked?

Resolution: `CITY-PACKAGE-R013` adds `.config/upstream.json` and one test. The tiers come from constitution R-XIII. Licences were read from each upstream licence file: Jolt Physics and JoltPhysics.js MIT, recastnavigation Zlib, recast-navigation-js MIT, meshoptimizer MIT, Material Maker MIT, FastNoise2 MIT, Effekseer and its web runtime MIT, ozz-animation MIT, Terrain3D MIT, godot_voxel MIT and The Forge Apache-2.0. The KTX-Software encoder is Apache-2.0. Material Maker's licence puts no restriction on exported maps.

Consequences: a shipped binary carries the notices of every project compiled into it, so the Recast entry needs both the Zlib and the MIT text. Authoring tools ship nothing, so they need a registry entry but no notice.

## Grounding

- The build and export rows: `CITY-PACKAGE-R001.1` to `CITY-PACKAGE-R001.3`.
- The mount and embed rows: `CITY-PACKAGE-R001.4` to `CITY-PACKAGE-R001.5`.
- The dev and query rows: `CITY-PACKAGE-R004.1` to `CITY-PACKAGE-R004.5`.
- The server rows: `CITY-PACKAGE-R006.1` to `CITY-PACKAGE-R006.6`.
- The mod rows: `CITY-PACKAGE-R007.1` to `CITY-PACKAGE-R007.5`.
- The dev host rows: `CITY-PACKAGE-R009.1` to `CITY-PACKAGE-R009.5`.
- The bound suites carry `CITY-PACKAGE-R001.1` to `CITY-PACKAGE-R013` under `tests/package/`, `tests/embed/` and `e2e/`.

## Assumptions

- A-1: Thirty rows are landed; ten are planned. Status: resolved-by-fact `CITY-PACKAGE-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The registry row already carries a clause in a legacy shape with backticked codes. Status: resolved-by-fact `CITY-PACKAGE-R013`. Decision: the refusal text normalises to the bare code shape; the codes stay verbatim.
- A-3: `RSS_LIMIT_MIB` and `CITY_QUERY_TYPES` name constants, not refusals. Status: resolved-by-fact `CITY-PACKAGE-R006.1`. Decision: the clauses carry none.

## Gap sweep

- crud: `CITY-PACKAGE-R007.2` (mods are discovered, ordered and tracked).
- consumers: `CITY-PACKAGE-R003.3` (hosts consume the kit artifact).
- config: `CITY-PACKAGE-R004.2` (the URL parameters select the run).
- docs: `CITY-PACKAGE-R010` (the repository skills teach each part).
- observability: `CITY-PACKAGE-R006.4` (the server logs structured lines).
- security-privacy: `CITY-PACKAGE-R009.3` (the token stays on the developer's machine).
- performance: `CITY-PACKAGE-R004.5` (the dev server serves the scenario).
- deploy: `CITY-PACKAGE-R003.1` (the release runs on tags).
- non-goals: n/a: the package never publishes game rules.

## Contradictions

- same-repo: none found; the rows agree with the rollups and the notes above.
- cross-repo-index: none found; the superseded IDs alias inside this repository.
- constitution: none found; the engine and source hold no network code.
- ecosystem-boundaries: none found; the family owns the npm package in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: The legacy refusal text of the registry row normalises to the bare code shape.
- D-3: Constant names never appear as refusal codes.
- D-4: The web budget gate measures the built artifact and not the dev server: a release ships the build, so the dev server's numbers never prove the artifact's budgets (`CITY-PACKAGE-R017`).

## Alternatives

- Bundled `three` in the engine. Rejected: the engine externalises it as a peer dependency.
- A wildcard export map. Rejected: each subpath is named and a tenth refuses.
- An interactive kit driver in the repo. Rejected: the extraction scaffolding leaves no trace.
- A budget gate on the dev server. Rejected: a release ships the built artifact, and the gate that proves it must open it the way CI builds it.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Ten rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 47 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 2 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-PACKAGE-R006. Closed by: CITY-PACKAGE-R006
