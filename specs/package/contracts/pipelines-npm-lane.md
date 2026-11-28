# Contract — shared npm release lane

Provider: pipelines PIPE-RELEASE-R033
Consumer: arbora-city CITY-PACKAGE-R001.6
Consumer: arbora-city CITY-PACKAGE-R003.1

## Wire shape

The consumer calls the reusable workflow `Knuckles-Team/pipelines/.github/workflows/npm_pipeline.yml@main` with `secrets: NPM_TOKEN: ${{ secrets.NPM_TOKEN }}`, `id-token: write` on the calling job, and these inputs:

| Input | Type | Value in this repository |
|---|---|---|
| `node-version` | string | `22` |
| `package-manager` | string | `pnpm` |
| `typecheck` | string | `pnpm run typecheck` |
| `lint` | string | `pnpm run lint` |
| `test` | string | `pnpm test` |
| `build` | string | `pnpm run build` |
| `publish` | boolean | `false` in `ci.yml`; `true` in `release.yml` |
| `pre-publish` | string | empty |

With `publish: true` on a `v*` tag, the lane checks that the tag equals `v` plus the `package.json` version, runs every gate, runs `pre-publish`, then publishes with provenance. `NPM_TOKEN` publishes the package's first release only, and the lane then registers the trusted publisher when the registry allows it. Every later release publishes by trusted publishing with the token empty (`PIPE-RELEASE-R033.2` to `R033.4`). The trusted publisher is this repository with the workflow file `release.yml`.

## Refusal codes

- `TAG_VERSION_MISMATCH`: the tag and the `package.json` version differ; nothing publishes.
- `GATE_FAILED`: a gate step exited non-zero; nothing publishes.
- `VERSION_EXISTS`: npm already holds the version; the job fails and nothing changes.

## Authoritative types

The input schema is the `on.workflow_call.inputs` block of the provider workflow, defined by `PIPE-RELEASE-R033`.

## Test vectors

`tests/package/release.test.ts` in this repository parses the release workflow and asserts the inputs above. The provider tests its workflow under `PIPE-RELEASE-R033`.
