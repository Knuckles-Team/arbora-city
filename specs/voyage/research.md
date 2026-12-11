# CITY-VOYAGE — Research

## Grounding

- The lifecycle and replay rows: `CITY-VOYAGE-R001.1` and `CITY-VOYAGE-R001.2`.
- The ship class rows: `CITY-VOYAGE-R002.1` to `CITY-VOYAGE-R002.4`.
- The fuel rows: `CITY-VOYAGE-R003.1` and `CITY-VOYAGE-R003.2`.
- The route rows: `CITY-VOYAGE-R004.1` to `CITY-VOYAGE-R004.3`.
- The docking rows: `CITY-VOYAGE-R005.1` to `CITY-VOYAGE-R005.3`.
- The flight rows: `CITY-VOYAGE-R006.1` to `CITY-VOYAGE-R006.4`.
- The budget row: `CITY-VOYAGE-R007.1`.

## Assumptions

- A-1: The whole family is planned; no source file exists yet. Status: resolved-by-fact `CITY-VOYAGE-R001.1`. Decision: the clauses state the specified behaviour until the owning change lands.
- A-2: The docking rows name their refusal codes. Status: resolved-by-fact `CITY-VOYAGE-R005.2`. Decision: the clauses carry those codes verbatim.

## Gap sweep

- crud: `CITY-VOYAGE-R006.1` (the plan is created, confirmed or expired).
- consumers: `CITY-VOYAGE-R007.1` (the inspector consumes the ship facts).
- config: n/a: the family holds no knob; the fixtures carry the data.
- docs: n/a: the row text and the contracts name the figures.
- observability: `CITY-VOYAGE-R003.1` (the gauge and the feed lines report state).
- security-privacy: `CITY-VOYAGE-R005.2` (refused calls turn away with their codes).
- performance: `CITY-VOYAGE-R007.1` (the marker cap holds at 400).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: ships are a reading, not a physics simulation.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the voyage engine in this repository only.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: An empty tank never destroys a ship; the scene holds no destroy effect.

## Alternatives

- A destroy effect on an empty tank. Rejected: the ship coasts and the run reason shows on the label.
- Rendering every ship. Rejected: the cap merges convoys and holds at most 400 markers.

## Review

- Author: spec-city lane author.
- Reviewer: pending — this lane runs one agent; the independent adversarial review is the lane reviewer's step on the pushed diff.
- R-1: The whole family is planned. Closed by: decided D-1.
