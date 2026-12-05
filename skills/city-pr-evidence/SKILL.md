---
name: city-pr-evidence
skill_type: skill
description: >-
  Put proof on a pull request: before and after screenshots for a visible change (via
  city-evidence), or charts drawn from real measurements (frame times, draw calls, heap, budget
  numbers, test counts) for one you cannot see. Hosts the images on the orphan branch
  arbora-city-evidence and writes an Evidence section for the PR body or a comment; with no PR
  yet, makes the evidence first and opens the PR with it already in the body. Use when adding
  evidence to a PR, proving a PR, showing the numbers, or before asking for review. Do NOT use
  for capturing screenshots alone (city-evidence) or for deciding whether the change is correct
  (the row's acceptance tests decide that).
license: MIT
tags: [arbora-city, evidence, pull-request, review]
metadata:
  version: '0.1.0'
---

# City PR evidence

A reviewer should be able to trust the PR from its Evidence section alone, without checking out
the branch.

Adapted from [z-stack](https://github.com/duolahypercho/z-stack) (MIT); see `skills/zstack-LICENSE`.
Scripts: `scripts/evidence.py` is city-evidence's report builder; `scripts/chart.py` draws one
before/after SVG per measured metric; `scripts/publish.py` pushes the folder to the orphan branch
`arbora-city-evidence` (never merged, never holds code) and prints raw URLs; `scripts/section.py`
prints the `## Evidence` markdown pointing at those URLs.

The section ends with one or both kinds of proof:

- **Screenshots**: the change is something a person sees.
- **Charts**: the change is something you measure — speed, size, memory, a failure rate, test
  results. Every number names the command that produced it.

## 1. Read the PR

1. `gh pr view --json number,url,baseRefName,headRefName,title,body`.
   - **No PR yet**: make the evidence first (steps 2-3), then open the PR with the Evidence
     section already in the body.
   - **PR exists**: work on its head branch; never touch the base.
2. `git diff --stat <base>...<head>` and the PR body. Decide the kind: visible → screenshots;
   measured → charts; usually both for a perf or budget PR.
3. Read the house rules the evidence must respect: budgets are gates (constitution R-V), a row
   is VERIFIED only when its acceptance test ran, and public text names no local paths.

## 2. Make the evidence

Screenshots — follow [city-evidence](../city-evidence/SKILL.md) end to end; its folder is the
input here. Base ref: the PR base (`origin/main`), after: the PR head (check it out or capture
from the branch worktree; both sides must run the same seed, stub and viewport).

Charts — write `.evidence/<slug>/metrics.json`, one entry per metric:

```json
[{"name": "p95 frame ms", "better": "lower", "unit": "ms",
  "command": "pnpm run test:e2e -- perf.browser.ts",
  "before": [16.4, 16.9, 16.2], "after": [14.1, 13.8, 14.4]}]
```

Lists of samples are better than single medians: `chart.py` marks a change "within noise" when
the medians differ by less than half the sample spread, so one lucky run cannot fake a win.
Sources that already exist: budget test output (`tests/engine/budgets.test.ts`,
`tests/engine/perfBudget.test.ts`), `getPerf`/perf samples, CI run numbers from
`.github/workflows/perf.yml` lanes, test counts and durations from the vitest run, bundle sizes
from `pnpm run build`. Run each command on both sides (base worktree and head) and record the
real numbers — never hand-write a chart.

Then draw:

```bash
python3 skills/city-pr-evidence/scripts/chart.py .evidence/<slug>/metrics.json --out .evidence/<slug>
```

## 3. Publish and attach

```bash
python3 skills/city-pr-evidence/scripts/publish.py --dir .evidence/<slug>     # pushes the orphan branch, prints URLs
python3 skills/city-pr-evidence/scripts/section.py --dir .evidence/<slug> --pr <n>   # or --branch <name> before the PR
```

- **PR exists**: append the section to the body (`gh pr view --json body` + `gh pr edit
  --body-file`), keeping everything already in the body, or post it as a comment when the body is
  protected. Re-run after every push that changes what the evidence shows; stale evidence is
  worse than none.
- **No PR yet**: open it with the section in the body: `gh pr create --title ... --body-file ...`.
- The evidence branch holds images and charts only, one folder per PR (`pr-<n>/`) or per branch
  before the PR exists (`branch-<name>/`). It is never merged and never holds code.

## 4. Report

Reply with the PR link, the Evidence section as posted, and one line per proof kind (what it
proves, what it does not). Correctness claims still belong to the acceptance tests: evidence
shows, tests decide.

## Rules

- **Real runs only.** Every chart number comes from a command named in the metric; every
  screenshot from the commit the manifest names.
- **Never force-push, never rebase** the PR branch to make evidence fit; capture what is there.
- **The evidence branch stays orphan.** If it ever looks mergeable into main, something is wrong.
- **Public text**: the PR, its body and the evidence branch name no internal host, private
  domain or local machine path.