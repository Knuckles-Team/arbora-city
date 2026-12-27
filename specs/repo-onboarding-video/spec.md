# CITY-VIDEO — Repo onboarding video

Component: Repository documentation and onboarding
Part: city.video — Repository video

Owner: arbora-city. Cross-repo IDs: PIPE-PAGES-R071 (the video hosting rule that publishes this source as release assets).

## User Scenarios & Testing

### User Story 1 - Repo onboarding video (Priority: P1)

A new contributor opens the repository's README and, inside one minute,
learns what Arbora City is, how it sits under the surrounding ecosystem
and how to start with it. The reason is onboarding without reading the whole
spec tree first: the video is the shortest truthful path in, and its words
come only from this repository's own documents.

**Acceptance Scenarios**:

1. **Given** the default branch carries `docs/video/script.json`, `docs/video/scene.json` and `docs/video/digest.json`, **When** the video release `video-0.1.0` is cut from the gated offline render, **Then** the release serves the video, its poster and the audit record at stable URLs, the README video block links them by release asset URL once the release exists, the Pages deploy carries zero video bytes, and the narration runs between 60 and 120 seconds.

### User Story 2 - The game footage records deterministically (Priority: P2)

A maintainer records the game footage of the video from the committed scene source.

**Acceptance Scenarios**:

1. **Given** a committed scene source, **When** the recording lane runs under one seed, **Then** each shot records at the exact frame count and the rerun gives the same frames.
2. **Given** a shot not named in the committed source, **When** the lane runs, **Then** it refuses `SHOT_SOURCE_MISSING` and records nothing.

### Edge Cases

- A repository without a committed video source renders nothing: the release
  procedure refuses with the missing source named, never a half-published video.
- A defective source (an empty sentence, a broken palette color) fails the
  bound test with the first defect named, never a committed half-state.
- A rerun of the recording lane under the same seed gives the same frames; a shot not named in the committed source refuses and records nothing.

## Requirements

- **FR-001** (rows `CITY-VIDEO-R001`, `CITY-VIDEO-R001.1`): The repository commits `docs/video/script.json` (one sentence per
  beat) and `docs/video/scene.json` (title and palette) as the single source of the
  narrated video; a bound test validates their shape, their grounding and the
  absence of private content.
- **FR-002** (row `CITY-VIDEO-R001.2`): The video publishes as a release asset of the dedicated immutable
  `video-<version>` release and the README video block links it by release asset URL once the release exists; the scene content digest records the
  re-render rule and the Pages deploy carries zero video bytes.
- **FR-003** (row `CITY-VIDEO-R002`): The game footage records through a deterministic lane with a virtual clock and a pinned backend, writes exact-frame-count shots as release assets, and never commits footage.

## Success Criteria

- **SC-001** (row `CITY-VIDEO-R001`): The rendered video is 1920x1080 at 30 fps and its narration lasts
  between 60 and 120 seconds.
- **SC-002** (row `CITY-VIDEO-R001.1`): Every committed sentence holds at most 32 words and the committed
  source holds at most 40 sentences, so one video stays inside one minute and a
  half.
- **SC-003** (row `CITY-VIDEO-R002`): Every recorded shot holds the exact frame count, and a rerun under the same seed gives the same frames.

## Assumptions

- The offline render runs through the explainer-video production skill and the
  hosting rule pipelines owns (PIPE-PAGES-R071); this repository owns the words, the
  palette and the digest record, never the encoder.
- A narration sentence states only what this repository's README already states;
  the video adds no claim of its own.
