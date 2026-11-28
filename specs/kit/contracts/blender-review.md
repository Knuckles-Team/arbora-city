# Contract — interactive kit review through the blender connector

Provider: blender-connector CONN-BLENDER-CONNECTOR-CONTENT-R008
Consumer: arbora-city CITY-KIT-R013
Consumer: arbora-city CITY-KIT-R015

## Wire shape

The reviewer calls Arbora `fleet.call` with `{ server: "blender-connector", tool, arguments }`:

- `blender_execute_blender_code` `{ code: string }` -> `{ result: string }`. The skill sends code that imports one stage module and calls `build([family_id], style)`.
- `blender_look` `{ view?: "front" | "top" | "street" }` -> an image of the viewport.

The provider functionality `export-and-validate-kit` in `content/apps/blender.yml` chains the two tools: build one family, export it, and report triangle counts per LOD.

## Refusal codes

- `CONNECTOR_UNAVAILABLE`: Blender or its add-on is not running; review stops and nothing is written.
- `SCOPE_REQUIRED`: the reviewer lacks `fleet:call`.

## Authoritative types

The tool schemas of the blender connector; the functionality defined by `CONN-BLENDER-CONNECTOR-CONTENT-R008`.

## Test vectors

`tests/kit/skill.test.ts` reads the skill and asserts the call shape above.
