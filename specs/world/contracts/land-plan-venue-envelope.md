# Contract: the land-plan venue envelope read (`world.venue.state`)

Provider: arbora ARBORA-WORLD-R009
Consumer: arbora-city CITY-WORLD-R121

## Wire shape

Arbora serves the land-plan venue: a caller opens a venue from a phased
land plan and steps it forward through the served venue operations
`world.venue.open`, `world.venue.step` and `world.venue.state`. Each
answer is one stable envelope holding the venue state, the ranked phases
and the events applied. The city engine maps this envelope through its
source layer: in live mode the engine reads the envelope from the served
operations and renders it as the city's land-plan view. The host reads
only through the served operations; the browser never contacts the
ranking engine directly.

## Refusal codes

Arbora refuses an invalid venue argument with `INVALID_ARGUMENT` and an
unknown venue with `NOT_FOUND`. The city engine refuses a malformed
envelope field at the venue read and renders nothing rather than a
partial venue.

## Authoritative types

The served envelope and its operations: arbora `ARBORA-WORLD-R009`. The
city-side venue read and its bound test: arbora-city
`CITY-WORLD-R121` (`tests/source/landPlanVenue.test.ts`, planned).

## Test vectors

`tests/source/landPlanVenue.test.ts::venue_envelope_maps_through_city_source`
(planned) holds the city-side vector: the engine maps the served
envelope through the source layer and renders it, and a malformed
envelope field refuses the render.
