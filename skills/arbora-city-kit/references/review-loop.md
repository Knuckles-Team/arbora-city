# Review loop: one kit family in a live Blender, through Arbora

This is the review procedure of [CITY-KIT-R013](../../../specs/kit/requirements.md) and
[CITY-KIT-R015](../../../specs/kit/requirements.md). The call shape is fixed by the
[blender review contract](../../../specs/kit/contracts/blender-review.md). Review is for a person's
eyes only: it never builds, validates or releases anything.

## Before you start

- A person runs Blender with the blender connector's add-on enabled, and has a checkout of this
  repository on the same machine.
- Your Arbora principal holds the `fleet:call` scope. Without it every call refuses
  `SCOPE_REQUIRED`.
- The open `.blend` file is saved. `blender_execute_blender_code` runs any Python in that session.

## The call shape

Every step is one Arbora `act` call with op `fleet.call`:

```text
act(op="fleet.call", params={
  "server": "blender-connector",
  "tool": "<tool name>",
  "arguments": { ... }
})
```

`act` answers first with a preview and a `plan_ref`. Read the preview, then send the same call
again with that `plan_ref` and `execute=true`. If you do not know an operation's parameters, ask
Arbora with `find(op="fleet.call")` first.

## Steps

1. **Check the session.** Call `blender_execute_blender_code` with a small read-only script:

   ```json
   { "code": "import bpy; print(bpy.app.version_string, len(bpy.data.objects))" }
   ```

   An answer of `CONNECTOR_UNAVAILABLE` means Blender or its add-on is not running. Stop; nothing
   was written.

2. **Build one family with the build's own code.** Send this as the `code` argument of
   `blender_execute_blender_code`. The review loads the same stage module the
   headless build runs, so what you see is what ships:

   ```json
   {
     "code": "import sys, importlib\nsys.path.insert(0, '<repository>/kit')\nimport style as kitstyle, stage10_commerce as stage\nimportlib.reload(stage)\nprint(stage.build(['building.fast-food'], kitstyle.load_style()))"
   }
   ```

   Replace `<repository>` with the reviewer's checkout path and the module and family id with
   yours. This is the contract form of [CITY-KIT-R008](../../../specs/kit/requirements.md). Until
   that row and [CITY-KIT-R001](../../../specs/kit/requirements.md) land, a stage module's `build`
   takes only `kitlib` and builds the whole stage; use `run_batch.run(stage, start, end, tag)` from
   `kit/run_batch.py` to build a slice of at most a few families instead.

3. **Look at it.** Call `blender_look` once per view:

   ```json
   { "view": "front" }
   ```

   Then `{ "view": "top" }` and `{ "view": "street" }`. Each call returns one image of the
   viewport.

4. **Read the numbers.** Call `blender_execute_blender_code` with a script that prints the
   triangle count per LOD node and the socket names. Compare the counts with the budget row
   [CITY-KIT-R004](../../../specs/kit/requirements.md); do not copy the caps into your notes.

5. **Fix in the repository, not in Blender.** Edit the stage module in the checkout, then repeat
   steps 2 to 4. Changes made by hand in the Blender scene are lost and never reach the kit.

6. **Finish.** Run `pnpm run kit:build` and `pnpm run kit:validate` locally. Only those gate the
   family. Commit the stage module, never a GLB.

## Related connector skills

Load these blender-connector skills by name for more detail: `blender-inspect-scene`,
`blender-review-viewport`, `blender-build-scene` and `blender-session-controls`.

## Refusals

| Refusal | Meaning | What to do |
|---|---|---|
| `CONNECTOR_UNAVAILABLE` | Blender or its add-on is not running | Ask the person to start it; nothing was written |
| `SCOPE_REQUIRED` | The principal lacks `fleet:call` | Ask for the scope; do not work around it |
