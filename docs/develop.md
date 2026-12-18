# Develop the game: a step-by-step guide

This guide is for a lane that follows steps and makes no judgement calls. Each step is one command and the output to expect. If the output differs, go to [When it fails](#8-when-it-fails). Run every command from the repository root.

## 0. Rules that never bend

1. Work on your own branch in your own worktree. Never touch `main`.
2. Never run `git add -A`, `git add .`, `git stash` or `git commit --no-verify`. Stage named files: `git add -- path1 path2`.
3. Do the row you were given and no other row. The row text is the requirement. Do not pick numbers or names of your own.
4. Write the test first, then the code. The test has the exact `path::name` from the row.
5. A failing test is a defect in your change or in the repository. Never delete it, weaken it, retry it until it passes or raise its timeout.
6. Run one test suite at a time. Never run two browser runs together. Run every browser command (a `playwright test`, `test:golden`, `golden:regenerate`, `perf:frame`, `doctor` or `play.mjs serve` command) through `scripts/capped.sh`, for example `scripts/capped.sh pnpm run test:golden`. It runs the command at low priority on two CPU cores, so a shared host stays usable. Playwright already uses one worker; never raise it. Software rendering can use many cores, which is why the cap exists.
7. Run `pnpm run test:golden` and `pnpm run golden:regenerate` only on a host with a GPU, or on a headless host whose one-minute load is under 8. On a busy shared host skip them, say so in the report, and leave the run to the owner. Never wait for the load to fall: skip, do not wait.
8. Never wait for the host load to fall before you start a command. The wave wrapper and `scripts/capped.sh` already limit your share. Start the command and wait for it to end.
8. If a step in this guide does not work as written, stop and write what you ran and what you saw in your report.

## 1. Install

| Tool | Version | Check command | Expected output |
|---|---|---|---|
| Node | 22 or newer (24 is tested) | `node -v` | `v22.` or higher |
| pnpm | 10.29.3, exactly | `pnpm -v` | `10.29.3` |
| Chromium | the one Playwright pins | `pnpm run doctor` | three `ok` lines |
| Git | any recent | `git --version` | a version line |

Steps:

1. `corepack enable` then `corepack prepare pnpm@10.29.3 --activate`. Skip when `pnpm -v` already prints `10.29.3`.
2. `pnpm install --frozen-lockfile`. Expected last line: `Done in` followed by a time.
3. `pnpm exec playwright install chromium`. Expected: a download progress bar ending in `Chrome Headless Shell` and `downloaded to`, or no output at all when the browser is already installed. Both are fine; step 4 proves it. Run it again after any change to `pnpm-lock.yaml`: a browser build that does not match the Playwright version makes every browser test fail with `Executable doesn't exist`.
4. `uvx pre-commit install --config .config/pre-commit.yaml --hook-type pre-commit --hook-type pre-push`. Expected: two `pre-commit installed at` lines. The repository keeps its hook file at `.config/pre-commit.yaml`; there is no `.pre-commit-config.yaml`. Skip this step when `.git/hooks/pre-commit` already exists in the shared repository.
5. `scripts/capped.sh pnpm run doctor`. Expected output, with your own versions and host:

```
ok   node 24.15.0 (needs >=22)
ok   pnpm 10.29.3 (needs 10.29.3)
ok   webgl2 renderer: ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device ...), SwiftShader driver)
{"node":"24.15.0", ... "software":true}
```

Three `ok` lines are the pass condition. The last line is the host record; copy it into your report.

### A host with no GPU

Nothing to configure. Every browser suite and `node scripts/play.mjs` launch Chromium with the software flags in `scripts/software-gl.mjs` (SwiftShader). The renderer string above must contain `SwiftShader`. Do not add flags of your own. Software rendering is slow: a page boot takes 10 to 60 seconds on a busy host. Wait for it.

Pinned context for every browser run (`PINNED_CONTEXT`): window 1280 by 720, scale 1, locale `en-US`, time zone `UTC`, reduced motion, no service workers, no retries.

## 2. Run the city on its demo data

1. `pnpm dev` (it needs no cap). Expected: a line `Local:   http://127.0.0.1:5173/`. The server stays in the foreground; run later steps in a second shell, or start it with `nohup pnpm dev > build/dev.log 2>&1 &`.
2. Open `http://127.0.0.1:5173/?seed=42`. The page shows a city with a `DEMO` badge. No network, no Arbora and no login are needed.
3. Pick a scenario, time or quality with the query: `?seed=42&scenario=outage&speed=1&time=12:00&quality=low`. The scenario ids are the files in `scenarios/` without `.json`.
4. Stop the server with `Ctrl-C`, or with `pnpm run dev:stop` when you started it in the background. Expected output: `stopped 2` (or `stopped 0` when none ran). Stop it before any browser test or `perf:frame`: Vite allows one dev server per checkout, and a second one refuses with `Found another Vite dev process`.

### Drive the page from a shell (no human, no display)

1. Start the dev server (step above).
2. `scripts/capped.sh node scripts/play.mjs serve --url "http://127.0.0.1:5173/?seed=42&time=12:00"` in a second shell. It prints nothing until the page is ready, which takes up to five minutes on a busy host: wait, do not stop it. Expected: one JSON line that says the server listens on `127.0.0.1:5175`.
3. `node scripts/play.mjs state` prints one JSON line with the tick, clock and seed.
4. `node scripts/play.mjs capture build/shot.png` writes a PNG of the 3D canvas only, with no panels. `node scripts/play.mjs page build/page.png` writes a PNG of the whole page, with the side panels and buttons. Use `page` to check any panel, button or text.
   - `node scripts/play.mjs text "<css selector>"` prints the text of the one element the selector matches, for example `node scripts/play.mjs text ".city-legend h2"`.
   - `node scripts/play.mjs click "<css selector>"` clicks that element. A selector that matches no element or several prints `SELECTOR_NOT_UNIQUE` with the count and exits 1; make the selector more specific.
5. `node scripts/play.mjs console` prints the page's console messages since the last call. A fresh dev page already holds `[vite]` debug lines and one `pageerror` about WebAssembly and a content security policy. Run it once before your change and once after; only a new `error` or `pageerror` entry is yours. The in-game clock advances while the page runs, so a `capture` from this server is for looking only; compare pictures with `pnpm run test:golden`.
6. `node scripts/play.mjs stop` closes the browser.

Verbs: `observe`, `actions`, `command <json>`, `input <json>`, `debug <json>`, `perf`, `state`, `capture <file>`, `page <file>`, `click <selector>`, `text <selector>`, `report <file>`, `console`, `stop`.

## 3. Run the city inside a host page

The city is one npm package, `@knuckles-team/arbora-city`. The host pages of the overstory and axil repositories mount it with `mountCity` from `@knuckles-team/arbora-city/engine` and give it a source from `@knuckles-team/arbora-city/source`.

1. `pnpm run build`. Expected: the build ends without an error and `dist/engine`, `dist/source` and `dist/embed` exist.
2. `pnpm run test:package`. Expected: `Test Files` all passed. This proves the exports the hosts import.
3. To see a live source against a local Arbora with authentication off, run `pnpm run dev:sandbox`. It needs the `arbora-sandbox` command from the Arbora release. Without it the script exits 3 with `SANDBOX_CLI_MISSING`. That is the correct result on a host that does not have the command. Report it and continue with the tests that need no sandbox.
4. With the sandbox command present, the page opens at the printed `page` URL with `?source=host`. In a host checkout the browser proof is `pnpm exec playwright test -c e2e/city-sandbox-stack.config.ts`.

A change to the package surface (`src/engine/index.ts`, `src/source/index.ts`, the exports map) needs step 2 to pass. A change to the engine internals does not change the host.

## 4. Every test level and its command

Run them in this order for every change. Stop at the first failure.

| Level | Command | Expected output |
|---|---|---|
| Types | `pnpm run typecheck` | no output, exit 0 (takes about a minute) |
| Lint | `pnpm run lint` | no output, exit 0 |
| One test file | `pnpm exec vitest run tests/path/file.test.ts` | `Test Files  1 passed (1)` |
| One test by name | `pnpm exec vitest run tests/path/file.test.ts -t "the_name"` | `1 passed` |
| One test project | `pnpm exec vitest run --project game` | `Test Files  N passed (N)` |
| Whole unit suite | `pnpm test` | no `failed` anywhere in the summary |
| Package suite | `pnpm run test:package` | all passed |
| Browser, one file | `scripts/capped.sh pnpm exec playwright test --project=chromium e2e/dev.browser.ts` | `N passed` |
| Visual golden | `scripts/capped.sh pnpm run test:golden` | `4 passed` |
| Timing budgets | `pnpm run perf` | all passed |
| Frame rate | see section 6 | one line per crowd size |
| Health | `scripts/capped.sh pnpm run doctor` | three `ok` lines |

Known failures that are not yours: on a host without `cargo`, `tests/engine/planet/noiseGraph.test.ts` (2 tests) and `tests/engine/planet/nativeTerrain.test.ts` fail with `REFUSED: cargo`. They fail the same way on a clean checkout. Prove it once: `git worktree add --detach build/base-check HEAD`, link the install with `ln -s ../../node_modules build/base-check/node_modules`, run the same files there from that directory, then `git worktree remove build/base-check`. Report the counts; do not fix or skip them.

Project names: `engine`, `game`, `embed`, `source`, `docs`, `kit`, `package`, `bench`, `perf`. A test under `tests/game/` runs in the `game` project, `tests/engine/` in `engine`, and so on. `pnpm test` builds the package once per run first, so the first call is slow.

Name the browser file after `playwright test`. Never write `pnpm run test:e2e -- <file>`: the filter is then ignored, every suite loads, and the kit suites stop with `ENOENT ... build/kit/catalog.json`. The browser suites run on one worker, in software rendering, in the pinned context. A browser test takes a minute or more.

## 5. Validate a visual change

The visual proof is the golden capture. It renders four reference cameras (`e2e/cameras.json`: `dense-core`, `suburban-street`, `waterfront-canal`, `skyline`) at noon and midnight, at seed 42, in software rendering, at 1280 by 720. It reduces each picture to a 64 by 36 luminance grid and compares the grid with `e2e/goldens/approved.json`.

1. `scripts/capped.sh pnpm run test:golden`. Expected last line: `4 passed`. It takes 5 to 60 minutes on a busy host, longer through `scripts/capped.sh`, with software rendering; the tests allow 60 minutes each; wait for it and run nothing else in a browser meanwhile. The pictures are in `build/captures/` (eight PNG files, never committed). Lines that start with `[WebServer]` and say `pinned asset not verified` are expected warnings.
2. A failing compare prints one line per golden in the failure message: `<camera>-<time> mean=<m> max=<x> PASS` or `FAIL`. The tolerances are fixed in `e2e/capture/compare.ts`:
   - `mean` (mean absolute cell difference) must be at most 25.5;
   - `max` (largest single cell difference) must be at most 96;
   - two runs on the same code must agree within a mean of 2.55.
3. For a change in a panel or button, which the golden cameras hide, run `scripts/capped.sh node scripts/play.mjs page build/page.png` (section 2) and look at that PNG too. Look at the pictures. Open a PNG from `build/captures/` with the image viewer your tool provides, and write one sentence per picture in your report: what changed and whether it is what the row asks for.
4. If the compare fails and the row asks for the visual change, the approved grids are out of date. Run `scripts/capped.sh pnpm run golden:regenerate`. Expected: `1 passed`, and `git diff --stat` shows `e2e/goldens/approved.json` and no other file changed by it. Run `scripts/capped.sh pnpm run test:golden` again. Expected: `4 passed`. Commit the new `approved.json` with the row.
5. If the compare fails and the row asks for no visual change, your change broke the picture. Fix the code.

A change in one corner of the city moves one luminance cell by a small amount. Do not widen a tolerance. A tolerance change is a spec change and needs its own row.

Kit goldens (`e2e/golden.browser.ts`, `pnpm run kit:validate`) need the built asset kit and Blender. They are not part of a lane's checks; CI runs them.

Warnings such as `pinned asset not verified` and `Vertex attribute "uv" not found` appear when the asset kit is not built. They are expected and are not failures.

## 6. Measure the frame rate

The target is 120 frames per second, a frame time of 8.33 ms. A software-rendering host cannot reach it, so there are two measures.

1. Logic cost, valid on any host: `pnpm run perf`. It runs the budget tests (the simulation step, ring updates, build times) with `CITY_PERF=1`. Expected: all passed. A budget failure names the number it exceeded.
2. Whole frame, on a host with a GPU and a display: `pnpm run perf:frame -- --crowd 0,1400,2000 --seconds 20 --camera dense-core`. It prints one line per crowd size with `p50` and `p95` frame times, and writes `build/bench/frame.json`.
3. Whole frame on a host with no GPU: add `--software`: `scripts/capped.sh pnpm run perf:frame -- --software --crowd 0 --seconds 10`. These numbers compare only with another run on the same host. They never prove the 120 fps target.

The scene is fixed: seed 42, scenario `outage`, quality `high`, one fixed camera pose from `e2e/cameras.json` (default `dense-core`), crowd of instanced pedestrians placed by a fixed formula. `build/bench/frame.json` records `camera`, `seed`, `scenario` and `host` (node, cpu, memory, load, renderer, `software`). Paste the `host` object and the `p50` and `p95` values into your report. Run the measure twice and report both; two runs more than 20 percent apart on a busy host mean the host was busy, not that the code changed.

## 7. Check a change against its spec row

1. `git grep -n "CITY-DOMAIN-R012" -- specs` finds the row. The row is one line in `specs/<domain>/requirements.md`.
2. Read, in order: the row; its line in `specs/<domain>/test-spec.md`; each row named in its `Depends:` clause.
3. The row's Acceptance cell names `path::name`. That test must exist, must assert every number in the row, and must pass: `pnpm exec vitest run <path> -t "<name>"`.
4. The row's `Shape` sentence lists the files. Your diff touches those files and no others, apart from tests and the spec files.
5. `// spec: <ROW-ID>` stands at the top of the test file and above the code that implements the row.
6. `pipelines-hook spec 2>&1 | tail -5`. Expected: `clean (N spec(s) checked)`. Install it once with `uv tool install git+https://github.com/Knuckles-Team/pipelines`.
7. `node scripts/next-rows.mjs` lists rows that are ready to build. A row is ready when every row in its `Depends:` clause has landed.
8. Commit with the row id in the trailer, in the same paragraph as the co-author line:

```
feat(domain): short subject

Spec: CITY-DOMAIN-R012
Co-Authored-By: <the lane's model name> <noreply@local>
```

## 8. When it fails

| You see | Cause | Do this |
|---|---|---|
| `Executable doesn't exist at .../chromium_headless_shell-NNNN` | Playwright and its browser build do not match | `pnpm exec playwright install chromium` |
| `REFUSED: cargo on the dev host is forbidden` | A planet test needs `cargo` | Known failure, section 4. Not yours |
| `no-webgl` or `WebGL2 is not available` | Chromium started without the software flags | Run through `pnpm exec playwright test` or `node scripts/play.mjs`; run `pnpm run doctor` and read its renderer line. Never launch Chromium by hand |
| `pinned asset not verified: city-assets/...` | The asset kit is not built | Expected warning. Not a failure unless the test names the asset |
| `Test timed out in 60000ms` in a unit file (for example `tests/engine/arch/upstream.test.ts`) | The host is busy | Run that one file alone; it passes alone. Report the load. Do not raise the timeout |
| `Test timeout of 900000ms exceeded` (an older checkout) in a golden test | The checkout predates the 60 minute timeout | Rebase on this branch and run again; the golden tests now allow 60 minutes |
| Test timeout in a browser suite | The host is busy and software rendering is slow | Check `uptime`. Run the one test alone. Do not raise a timeout; report the load and the test |
| `Found another Vite dev process` or `port ... already in use` | An earlier dev server is still running | `pnpm run dev:stop`, then run again |
| `net::ERR_CONNECTION_REFUSED` from a script | The dev server did not start (see the line above) or is still starting | Stop old servers as above, run again, wait up to two minutes |
| `SANDBOX_CLI_MISSING` (exit 3) | The Arbora sandbox command is absent | Correct behaviour on this host. Report it and skip the sandbox step |
| `FRAME_NO_GPU: ...SwiftShader` | `perf:frame` found no GPU | Add `--software` and read section 6 |
| `FRAME_CAMERA_UNKNOWN` | A camera name that is not in `e2e/cameras.json` | Use one of the four names printed |
| `the frame did not settle within 400 reads` | The scene never gave two equal frames | Stop the dev server (`pnpm run dev:stop`), run `pnpm run test:golden` again alone. A slow host only takes longer. If it repeats on a clean checkout of the base commit, report it as host debt with both outputs |
| A golden `mean` or `max` above the tolerance | The picture changed | Section 5, step 4 or 5 |
| A test passes alone and fails in the full run | A hidden shared state or a real-time dependency | Run it three times alone with `pnpm exec vitest run <file> --repeats 3`. Report the file. Do not retry the suite until it passes |
| `Cannot find module` after a pull | Dependencies changed | `pnpm install --frozen-lockfile` |
| A hook fails on commit | The change breaks a repository rule | Read the hook's message and fix the cause. Never skip the hook |

## 9. Rules that keep tests repeatable

The simulation must give the same result for the same seed on every host. Follow these in every row:

1. Simulation code takes randomness from the seeded generator in `src/engine/core/prng.ts`. Never call `Math.random`.
2. Simulation code takes time from the tick count. Never call `Date.now`, `performance.now`, `setTimeout` or `setInterval` there.
3. Trigonometry, powers and exponentials in simulation code come from `src/engine/arch/detmath.ts`.
4. A test that needs a time or a random number passes a fixed value or a seeded generator. It never reads the clock.
5. A browser test waits on a page condition (`waitForFunction`, an `expect` with a locator). It never waits a fixed number of milliseconds.
6. No test reaches the network. The demo source and the local kit serve every page.
7. Time zone is `UTC` in every suite; do not read local time.
