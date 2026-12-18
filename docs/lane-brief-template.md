# Lane brief template

Copy this file, fill every `<...>`, and give the copy to the lane next to [the development guide](develop.md). A brief names the row ids, the exact files, the acceptance commands and the visual check. A lane receives nothing else, so the brief must hold every number the lane needs. Delete the guidance in italics before use.

---

# Task <LANE-NAME>: <the row title in one line>

Repository: `arbora-city` (clone `https://github.com/Knuckles-Team/arbora-city.git`).
Branch: `<lane-branch>`, cut from `origin/main`. Push the branch only when every check below is green. Open no pull request.

## Setup

Run these in order. Each must print the expected output; the guide's section 1 lists it.

```
git clone https://github.com/Knuckles-Team/arbora-city.git && cd arbora-city
git checkout -b <lane-branch> origin/main
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
scripts/capped.sh pnpm run doctor
```

Read `docs/develop.md` completely before you change a file. Then read the row below and the rows in its `Depends:` clause.

## What to do

*One bullet per file. Name the exported function or the test, with the number or string the row gives. A bullet that says "improve" or "handle" is not allowed.*

- Test first: create `<path/to/test>` with the test `<name>`. It asserts <the exact numbers of the row>. Put `// spec: <ROW-ID>` at the top.
- Code: edit `<path/to/file>`. Add `<exportedName>(<args>): <return>`. Put `// spec: <ROW-ID>` above it.
- Wiring: <the one call site that joins the code to the game, for example the `GameSystem` list of its domain>.
- Do not touch any other file, apart from the spec files named below.

## Row text

*Paste the full row from `specs/<domain>/requirements.md`, then its line from `test-spec.md`, then the full text of every row it depends on that the lane needs.*

### `<ROW-ID>`

<the row text>

## Acceptance

All of these must pass. Paste the last lines of each output into the report.

1. `pnpm run typecheck` exits 0.
2. `pnpm run lint` exits 0.
3. `pnpm exec vitest run <test file> -t "<test name>"` prints `1 passed`.
4. `pnpm exec vitest run --project <project>` prints no `failed`.
5. `pnpm test` prints no `failed`. Compare any failure with a clean checkout of `origin/main` before you call it yours.
6. <Browser rows only> `scripts/capped.sh pnpm exec playwright test --project=chromium <e2e file>` prints `<N> passed`.
7. `pipelines-hook spec 2>&1 | tail -3` prints `clean`.
8. `git log origin/main..HEAD --format='%an %s'` shows the configured author on every commit, and each commit message has the `Spec:` line directly above the co-author line.

## Visual check

*Logic rows write: "None. The row changes no picture." and the lane runs `scripts/capped.sh pnpm run test:golden` once to show it still prints `4 passed`.*

*Visual and gameplay rows write all of this:*

1. Capture before: on a clean `origin/main` worktree run `scripts/capped.sh pnpm run test:golden` and keep `build/captures/` as `before/`.
2. Capture after: on the branch run `scripts/capped.sh pnpm run test:golden` and keep `build/captures/` as `after/`.
3. Name the camera and time that must show the change: `<camera>-<noon|midnight>`. Name what must be different in it, in one sentence: `<for example: the lamp posts glow after dusk>`.
4. The compare must print `PASS` for the four cameras the row does not name, and either `PASS` or a `FAIL` explained by step 3 for the named one.
5. When the named view fails the compare and the row asks for the change, run `scripts/capped.sh pnpm run golden:regenerate`, then `scripts/capped.sh pnpm run test:golden` must print `4 passed`. Commit `e2e/goldens/approved.json` in its own commit.
6. For a panel or a button (the golden cameras hide them), run `scripts/capped.sh node scripts/play.mjs page build/page.png` and look at the PNG; use `node scripts/play.mjs click "<selector>"` and `node scripts/play.mjs text "<selector>"` to drive and read the element. For a state change with no picture, use `node scripts/play.mjs state` and `node scripts/play.mjs observe` before and after, and report the two values.
7. Write one sentence per named picture in the report: what a viewer sees.

## Rules

- Work only on your branch. Stage explicit paths: `git add -- <path> <path>`.
- Commit messages end with one paragraph: the line `Spec: <ROW-IDS>`, directly followed by the line `Co-Authored-By: <the lane's model name> <noreply@local>`.
- No `# noqa`, `eslint-disable`, `@ts-ignore`, skipped test, weakened assertion or raised timeout. No `--no-verify`.
- Simulation code uses the seeded generator and the tick count (guide section 9).
- If a step does not work as the guide says, stop and write what you ran and saw in the report.

## Report

Write `REPORT.md` in your lane directory, outside the repository: what you did; the row ids; the commits; the exact output lines of every acceptance command; for a visual row the compare lines and your sentences; what is left; what you were unsure of; the host record from `pnpm run doctor`. End with the line `READY <head sha>` only when everything passed.

## Definition of done

Every acceptance command passes, the named test passes by name, the visual check holds, the branch is pushed, and `REPORT.md` ends with `READY <head sha>`.
