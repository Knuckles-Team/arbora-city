# Contract — shared npm release lane

Provider: pipelines PIPE-RELEASE-R033
Consumer: arbora-city CITY-PACKAGE-R001.6
Consumer: arbora-city CITY-PACKAGE-R003.1

## Wire shape

The consumer calls the reusable workflow `Knuckles-Team/pipelines/.github/workflows/npm_pipeline.yml@main` with `secrets: inherit` and these inputs:

| Input | Type | Value in this repository |
|---|---|---|
| `node-version` | string | `22` |
| `package-manager` | string | `pnpm` |
| `typecheck` | string | `pnpm run typecheck` |
| `lint` | string | `pnpm run lint` |
| `test` | string | `pnpm test` |
| `build` | string | `pnpm run build` |
| `publish` | boolean | `false` in `ci.yml`; `true` in `release.yml` |
| `pre-publish` | string | `node scripts/pack-kit.mjs` in `release.yml`; empty in `ci.yml` |

With `publish: true` on a `v*` tag, the lane checks that the tag equals `v` plus the `package.json` version, runs every gate, runs `pre-publish`, then runs `npm publish --provenance --access public`.

## Refusal codes

- `TAG_VERSION_MISMATCH`: the tag and the `package.json` version differ; nothing publishes.
- `GATE_FAILED`: a gate step exited non-zero; nothing publishes.
- `VERSION_EXISTS`: npm already holds the version; the job fails and nothing changes.

## Authoritative types

The input schema is the `on.workflow_call.inputs` block of the provider workflow, defined by `PIPE-RELEASE-R033`.

## Test vectors

`tests/package/ci.test.ts` in this repository parses both workflows and asserts the inputs above. The provider tests its workflow under `PIPE-RELEASE-R033`.
