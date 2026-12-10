# CITY-ACCESS — Accessibility: reduced motion, non-colour encodings, captions, screen-reader text and keyboard reach

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City accessibility
Part: city.control — Controls and access
Depends-on: CITY-CONTROL-R001.2, CITY-AUDIO-R001.5

## Outcome

A person who avoids motion, cannot tell colours apart, cannot hear, uses a screen reader or uses only a keyboard can read and operate the city. Motion calms without changing the simulation. Every status has a glyph and a word beside its colour. Every sound has a caption. Every panel is DOM with roles and names. Every control and every selection is reachable by keyboard.

## User Scenarios & Testing

### User Story 1 - A viewer who avoids motion (Priority: P1)

A viewer with reduced motion set in the system opens the city.

**Acceptance Scenarios**:

1. **Given** the reduced-motion preference, **When** the avatar mode changes, **Then** the view fades in 0.2 s instead of flying.

### User Story 2 - A viewer who cannot tell red from green (Priority: P1)

A viewer reads van outcomes and gate states without colour.

**Acceptance Scenarios**:

1. **Given** a refused tool call, **When** its van drives, **Then** it carries the refused glyph and the word `refused`.

### User Story 3 - A viewer who cannot hear (Priority: P1)

A viewer with sound muted still learns of a siren.

**Acceptance Scenarios**:

1. **Given** captions on and audio muted, **When** a fire truck leaves to the left, **Then** the caption reads `[siren, fire station] left`.

### User Story 4 - A screen-reader and keyboard user operates the city (Priority: P1)

A screen-reader user selects a building, reads it and runs a tool with the keyboard only.

**Acceptance Scenarios**:

1. **Given** the overview, **When** the user presses the arrow keys and `Enter`, **Then** the inspector opens and reads the building's kind, form, state and provenance.
2. **Given** the confirm dialog, **When** it opens, **Then** the screen reader announces its title and description.

### Edge Cases

- Reduced motion leaves every replay digest unchanged.
- A mount option for reduced motion wins over a stored setting.
- A panel refresh never moves keyboard focus.

## Requirements

- **FR-001**: Reduced motion calms presentation only. Rows: `CITY-ACCESS-R001.1`.
- **FR-002**: Every status has a glyph and a label, and status colours stay apart under colour-vision simulation. Rows: `CITY-ACCESS-R001.2`.
- **FR-003**: Every audio cue has a caption with direction. Rows: `CITY-ACCESS-R001.3`.
- **FR-004**: Every panel has a role, a name and live regions. Rows: `CITY-ACCESS-R001.4`.
- **FR-005**: Every control and selection is reachable by keyboard. Rows: `CITY-ACCESS-R001.5`.
- **FR-006**: Settings persist and reach every consumer. Rows: `CITY-ACCESS-R001.6`, `CITY-ACCESS-R001.7`.
- **FR-007**: A served browser proof scans and operates the city. Rows: `CITY-ACCESS-R001.8`.

## Success Criteria

- **SC-001**: Zero automated scan violations at levels A and AA. Rows: `CITY-ACCESS-R001.8`.
- **SC-002**: Every encoding state has a distinct glyph. Rows: `CITY-ACCESS-R001.2`.
- **SC-003**: Every cue key has a caption. Rows: `CITY-ACCESS-R001.3`.

## Assumptions

- Hosts pass `MountOptions.reducedMotion` from their own setting when they have one.
- The 2D schematic stays an additional visual view; the DOM panels are the non-canvas equivalent.

## Why a new spec

The search `git grep -n "accessib\|reduced motion\|caption\|screen reader\|aria" -- specs` found only `CITY-PACKAGE-R001.4` (the `reducedMotion` mount option, with no behaviour). In overstory, `OVERSTORY-CITY-R027` describes keyboard access to the page panels; the supersede table in the `CITY-PACKAGE` plan maps it here, because this spec now owns every accessible form of the city.

## Scope and interfaces

Owned: the motion policy, the glyph and label fields of encodings, the status palette check, captions, ARIA text, keyboard regions and selection, and accessibility settings. Not owned: the binding table (`CITY-AVATAR-R013`), the cues (`CITY-AUDIO`), the panels' content (`CITY-CONTROL`, `CITY-PERF`).
