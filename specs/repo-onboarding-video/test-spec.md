# CITY-VIDEO — Test specification

Governing spec: [spec.md](spec.md).

## Row test entries

- `CITY-VIDEO-R001.1`: `tests/docs/repo-video-doc.test.ts` "the video source shape is valid", "the video source stays inside the sentence ceiling", "the video source names its grounding", "the video source holds no private content". The committed source validates against its shape, stays inside the sentence ceiling, names the document each sentence echoes, and holds no private content.
- `CITY-VIDEO-R001.2`: `tests/docs/repo-video-doc.test.ts` "the scene content digest matches the sources", "the README links the video by release asset URL". The recorded scene content digest matches the committed scene sources, and the README links the video by release asset URL.

## Failure modes

| Row | Invalid input | Missing dependency | Concurrency or race | Partial failure | Retry and idempotency | Timeout or limit | Authz boundary | Upgrade, migration, rollback |
|---|---|---|---|---|---|---|---|---|
| `CITY-VIDEO-R001.1` | `CITY-VIDEO-R001.1` (an empty sentence or a broken palette color refuses by index or slot, caught by `the video source shape is valid`) | n/a: the source is committed JSON; the bound test reads no external service | n/a: one test process reads the files | n/a: validation is whole-file; nothing is written half-way | n/a: rerunning revalidates from the committed bytes | `CITY-VIDEO-R001.1` (40 sentences and 32 words per sentence, bounded by `the video source stays inside the sentence ceiling`) | n/a: the files hold no credential; `the video source holds no private content` refuses private content | n/a: editing the source is an ordinary docs commit |
| `CITY-VIDEO-R001.2` | `CITY-VIDEO-R001.2` (a stale or missing digest record refuses `the scene content digest matches the sources`) | `CITY-VIDEO-R001.1` — the digest hashes the two scene sources that row commits | n/a: the digest is a pure function of the committed bytes; two runs agree | n/a: one release cut per tag; the tag is immutable | `CITY-VIDEO-R001.2` — the cut re-runs; an immutable tag is never rewritten | n/a: hashing two small JSON files; the render ceiling belongs to the production skill | n/a: the cut runs with the repository's release permissions; no new credential | `CITY-VIDEO-R001.2` — a scene edit changes the digest; the next cut carries the new digest and the old release asset stays resolvable |
