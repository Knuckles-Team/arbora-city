# CITY-WORLD research

Findings that support decisions in plan.md, in this platform's terms.

## The live fleet is the connector authority

Question: what is the authority for which connectors exist, which are
online, and which tools they serve?

Resolution: the served fleet catalog read (`fleet.catalog.list`) is the
authority. A curated list was rejected: it duplicates a fact owned by the
served catalog, goes stale on every onboarding, and adds a second source
the city would have to reconcile.

Live capture: 75 registered
servers — 7 served packs (audio-transcriber 12 tools, dockerhub 82,
mealie 254, nextcloud 89, openbao 42, sql 33, vector 7), 67
registered-unpublished, plus the arbora core pack (15 skills, 29 prompts).
The arbora core is excluded from the connector district: it is a core
platform component and renders as a landmark, not a connector.

Consequences: the connector district is 78 plots (6 columns × 13 rows),
exceeding the current 74-connector catalog; the hosted read is cached for
60 s; an unreachable read degrades the city to its bundled snapshot
(captured the same day) with the mode badge reading `SIMULATED`.

## Pinned binary assets and the security gate

Question: how do the 18 pinned binary character assets pass the
repository's security gate, which inspects every source file?

Resolution: reading the gate source, the sanitizer decodes every file
strictly and skips only a fixed list of trusted binary extensions
(images, fonts, media, archives). The GLB extension is not on that list,
and the gate has no file-level, path-level or value-list exemption
(anywhere in the sanitizer: only a justified per-line marker in text
files). So the binary assets are uninspectable as-is, and the fix is an
upstream gate change: add the GLB extension to the sanitizer's excluded
extension list in pipelines (the gate-owning repository), with a bound
test.

In the meantime the lane keeps the provenance intact: one exact source
commit, per-file sha256 and byte count in
`public/city-assets/assets.lock.json`, the dataset survey (used and
rejected) in `public/city-assets/SOURCES.md`, and startup verification of
every pin in the app (CITY-KIT-R007). The overstory lane's commit
and push are blocked on the upstream gate change landing first.

## Licensing is a gate, not a note

Question: when the asset scale-out (CITY-KIT-R008) uses generated
models, whose licence must be checked?

Resolution: not only the hosting repository's. Some 3D-generation model
licences restrict use by territory or scale, so the generator model's
terms are part of the asset's provenance. The lockfile therefore carries a
per-file `license` and a top-level `license_allowlist`; startup
verification refuses a pin whose license is outside the allowlist
(CITY-KIT-R007), and every locked asset passes automated QA against
the stated budgets (triangles ≤ 4000, materials ≤ 16, texture size ≤
2048 px, bounds) with a rendered turnaround thumbnail on file for human
review. A failing asset never enters the lock.

## Direction review of 2026-11-20: decisions the review left open

Question: the review names R022 as the row that becomes full customization. In this spec R022 is the NPC dialogue row.
Resolution: the customization extends R032 (operators shape the city) and the new R040 (the edit layer). R022 keeps the dialogue. The review's intent, "manual overrides only" becoming a full layer over the generator, is carried by R032 and R040.

Question: principle R-G1 says no business, product or connector is named in game code, but the core landmarks (R004) and the bundled fleet snapshot (R002, R014) name platform components.
Resolution: the new modules (mapping, growth, traffic, hall, edit layer) name nothing, and a test enforces it. The landmarks and the snapshot are a labelled simulated fallback. They move into served facts when R021 lands, and the fallback shrinks to the neutral fixture in `graphFacts.ts`.

Question: how is the "ship arrives at the exchange" horn cued when the sim has no such event?
Resolution: the cue table keys the horn on `ship.arrived`, which the exchange archetype will emit when time-series and market facts are served. The cue is tested, and the event is planned.

Question: which web UI route is the twin of each city work action (R043)?
Resolution: the parity table records only what exists. Onboarding maps to the fleet view. Dispatch and the layout edit have no web UI twin yet and name the row that closes the gap. The parity test fails if a work action has neither.

Question: where do the first-person, interior and dialogue views stand (R043)?
Resolution: they stay planned behind R019 and R022. Pure view actions need no web UI twin.

Question: should the audio start on page load?
Resolution: no. Browsers block it before a user gesture and it surprises an operator. The engine starts muted, the toggle is the gesture, and the WebMCP tool may be ignored by the browser until a gesture has occurred.

Question: R012.9 golden viewpoints.
Resolution: still blocked on the Arbora no-auth rows (`ARBORA-IDENTITY-R004.7.3`, `ARBORA-FLEET-R085`) and the engine content-pack refusal. The local simulated capture harness is planned in R031 and R012.9 and is not claimed done here.

## Production-world review of 2026-11-20

The [2026-11-21 screenshot audit](asset-pack.md#screenshot-audit) compares three reference city views, two current city views and eleven detailed kit references. The seven pasted notes have identical contents. Their 4 m grid and library suggestions are design candidates. This draft adopts local module dimensions and freeform, road-relative placement. The supplied screenshots establish the visual bar even though the linked video could not be inspected.

Question: can the current procedural city be called production-grade or be
compared visually with a commercial city builder?

Resolution: no. It is a systems visualization with a legible interaction
model, not yet a composed game world. The observed scene has a repetitive
road grid, sparse district differentiation, weak horizon composition, flat
terrain, and incomplete building silhouettes. Rendering correctness and
frame pacing repairs do not substitute for authored visual hierarchy.

The durable design decision is R041: build one production-world vertical
slice before broadening the map. It must prove a dense core, skyline, terrain,
waterfront, river or canal, bridges, boats, sky and ambient flight, plus
watertight building geometry. The three approved overview cameras are the
review artifact. No direct asset or design copying from commercial games is
permitted; R013 and R046 remain the provenance gate.

Question: why do character locations reset and disagree between viewers?

Resolution: the current `initSim` creates a browser-local roster and the page
disposes it on unmount. The stored layout is shared, but the character state
is not. R047 moves the source of truth to Medulla through Arbora's revisioned
city-state operation. Snapshot cadence stays bounded; visual interpolation is
local only. Human avatars can update only their own virtual location. Physical
location is out of scope and must never enter the city state.

## The civilian pack is generated by the kit, not pinned (R049)

Question: should the twelve civilian variants be pulled from a pinned source (CITY-KIT-R018) or generated by the kit?

Resolution: the kit generates them. Constitution R-VII requires every kit asset to come from a kit script, and R018 pins a source only when it is made outside the build. The pack is original low-poly geometry that the repository can describe as data (a roster of palette swatches, builds and attires), so a pinned binary would add a second copy of what the script already derives. A pinned release asset would also need a maintainer upload and a licence record for work that is our own. The generator is `kit/civilians.mjs`; it needs no Blender (it writes skinned GLBs with `@gltf-transform/core`), so the output is a pure function of the roster, the palette and the script and is byte-stable. The earlier pack was placed by hand under the retired asset tree and the kit build never made it, so the kit job could not run its suite.

Consequences: the lock lists each civilian file with its digest, the licence `CC0-1.0` and the source id `civilian-pack`, like an imported source, and the catalog lists it as no family (the roster file `kit/civilians.json` records the licence, the source id and the origin). `civilianPack.test.ts` joins the `kit-suites` job with the kit required. The build produces the pack only for a full build (`--families all`).

## Grounding

- The ecosystem and sim rows: `CITY-WORLD-R002` to `CITY-WORLD-R015`.
- The follow-on and encoding rows: `CITY-WORLD-R021` to `CITY-WORLD-R046`.
- The production-world rows: `CITY-WORLD-R031.1`, `CITY-WORLD-R041` and `CITY-WORLD-R048.1` to `CITY-WORLD-R048.17`.
- The pack, soundscape and worldgen rows: `CITY-WORLD-R049` to `CITY-WORLD-R068`.
- The economy rows: `CITY-WORLD-R070` to `CITY-WORLD-R100`.
- The economic-loop rows: `CITY-WORLD-R103` to `CITY-WORLD-R116`.
- The review-fix rows: `CITY-WORLD-R026.1`, `CITY-WORLD-R047.1`, `CITY-WORLD-R048.8.1`, `CITY-WORLD-R053.1`, `CITY-WORLD-R101.1` and `CITY-WORLD-R102.1`.
- The real-cost rows: `CITY-WORLD-R069.1` to `CITY-WORLD-R081.2` and `CITY-WORLD-R076.1`.
- The scenery and play-systems rows: `CITY-WORLD-R117` to `CITY-WORLD-R119.25`.
- The player-economy rows: `CITY-WORLD-R120.1` to `CITY-WORLD-R120.17`.
- The bound suites under `tests/engine/`, `tests/game/` and `e2e/` ground the built rows, for example `CITY-WORLD-R002` and `CITY-WORLD-R119.1`.
- The planet road and land rows: `CITY-WORLD-R129.1` to `CITY-WORLD-R130.4`, on the founding check `validateSettlement` in `src/engine/planet/settlement.ts:172`.
- The planned suites carry `CITY-WORLD-R021` to `CITY-WORLD-R120.17` under `tests/engine/` and `e2e/`.

## Assumptions

- A-1: The built flag is file existence; some bound test names are still planned inside their files. Status: resolved-by-fact `CITY-WORLD-R050`. Decision: the clauses carry the specified behaviour either way.
- A-2: Twenty-one economy rows hold no test-spec entry. Status: resolved-by-fact `CITY-WORLD-R089`. Decision: a new planned section in test-spec.md cites each planned binding.
- A-3: The family names constants rather than refusals. Status: resolved-by-fact `CITY-WORLD-R002`. Decision: CONNECTOR_DISTRICT, GROWTH_RULES, COMPETENCY_QUESTIONS, AGENT_STATES, AGENT_TRANSITIONS and ECONOMY_TICK_GAME_S stay out of the clauses and every clause carries none.
- A-4: Grade limits, spans and side slopes are round values for each road class. Status: decided D-3. Decision: they are data of the class table, and the driving tests judge them.

## Gap sweep

- crud: `CITY-WORLD-R120.2` (a transfer round-trips through the ledger).
- consumers: `CITY-WORLD-R119.24` (the six service managers consume the step order).
- config: `CITY-WORLD-R025` (the encoding table is committed data).
- docs: n/a: the row text names the figures.
- observability: `CITY-WORLD-R010` (events carry provenance and a badge while simulated).
- security-privacy: `CITY-WORLD-R005` (characters boot with pseudonymous ids).
- performance: `CITY-WORLD-R078` (both views hold the frame budget).
- deploy: n/a: the family ships in the package build.
- non-goals: `CITY-WORLD-R117` (scenery never follows platform data by design).

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the served fleet catalog stays the connector authority.
- ecosystem-boundaries: none found; the family owns the city world in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One seeded world feeds generation, economy and view alike.
- D-3: Earthwork is an entry of the planet log. So roads, digs and craters have one order, one undo and one store.
- D-4: One score judges land at founding and later. A second rule would let the city grow where it could not start.

## Alternatives

- A curated connector list. Rejected: the served fleet catalog is the authority.
- Per-view economy state. Rejected: both views read one tick state.
- Roads as textures on the ground. Rejected: steep land would tilt the lanes, and no cut or fill would show.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The planned rows keep their clauses. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 166 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 15 world rows whose acceptance cited a bound test absent from the repository as `(planned)` (missing behaviour the owning change adds), and corrected stale cites: CITY-WORLD-R118's terrain tests repointed to their real describe/it names; CITY-WORLD-R030's tour cite fixed (no `tests/engine/CityPage.test.tsx` exists — the browser proof is planned under CITY-HUD-R004); CITY-WORLD-R047.1's presence cite repointed to `tests/engine/avatarPresence.test.ts`; kit-staging notes added for R005/R033/R046; and repo-relative shape paths for R032/R053.1/R101.1/R102.1/R048.8.1. Closed by: CITY-WORLD-R118
- R-3: Independent review (hook migration) found two pre-existing structural defects in this spec, both present at fdde3772 and surfaced by the gates when the files entered their diff scope. (1) spec-decomposition check (e): the row `CITY-WORLD-R041.1` (production-world visual slice) existed with no parent `CITY-WORLD-R041` row — the ".1" was a numbering artefact (the retired OVERSTORY-CITY-R041 is aliased to CITY-RENDER-R001) and the row is self-contained with no cross-references. Fixed by promoting the row to `CITY-WORLD-R041` and updating every reference (requirements Depends note, tasks T243, test-spec planned/e2e rows, plan heading and research notes); spec-decomposition is clean for all 37 specs. (2) plan-conformance: plan.md carried two non-template level-2 headings ("Playable settlement pipeline", "City services and player economy as play") and cited unknown IDs `OVERSTORY-CITY-R003`/`OVERSTORY-CITY-R017` (no such overstory rows exist). Fixed by demoting the headings to `###` (their children to `####`) and relocating both sections to the end of Phase 1: Design — the relocation matters because the spec-standard seam analysis reads everything from `## Cross-repo seams` to the next level-2 heading, so leaving demoted sections at the foot of the file would turn their table rows and bullets into phantom seams. The seam cites and the contract `Consumer:` line are repointed to the rows overstory actually defines: `OVERSTORY-CITYHOST-R003` (host page row) and `OVERSTORY-CITYHOST-R006` (gateway allowlist row, which also owns the `fleet.catalog.list` 60 s cache); the contract's "(the host page row R017)" note is repointed to `OVERSTORY-CITYHOST-R006`, whose row text carries that exact bound. Not fixed, recorded for the author: the contract Notes still cite "the overstory spec's follow-on rows R019–R024" and "the host page row R003 amendment, T042" — no overstory row ends R019–R024 and T042 exists only in other specs' task lists, so a faithful repoint needs the author's intent. plan-conformance is clean for the plan; the seam analysis lists the one real seam again. Closed by: CITY-WORLD-R041
