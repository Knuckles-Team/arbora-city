# GAME-FPS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-201 | GAME-FPS-R001 | Contract | Click the game canvas element. | The pointer lock is active. The cursor is hidden. | `fps.test.ts::mouseLock` |
| T-202 | GAME-FPS-R002 | Contract | Hold the w key for one second with a walk speed of eighty. | The camera moves forward by eighty world units. | `fps.test.ts::keyboardMove` |
| T-203 | GAME-FPS-R003 | Contract | Move the mouse by one hundred pixels horizontally. | The camera yaw changes by the expected amount. | `fps.test.ts::cameraRotate` |
| T-204 | GAME-FPS-R004 | Contract | Hold the shift key and press the w key. | The movement speed is twice the walk speed. | `fps.test.ts::sprint` |
| T-205 | GAME-FPS-R005 | Contract | Fire a ray at a flat terrain tile at elevation five. | The hit position has a y value of five and the correct tile index. | `fps.test.ts::raycastHit` |
| T-206 | GAME-FPS-R006 | Contract | Press the space key when the camera is on the ground. | The camera moves upward and then falls back to ground level. | `fps.test.ts::jump` |
| T-207 | GAME-FPS-R001.1 | Contract | Click the canvas and then press escape. | The pointer lock is released. The cursor becomes visible. | `fps.test.ts::lockActivation` |
| T-208 | GAME-FPS-R002.1 | Contract | Set the config walk speed to one hundred and run the movement test. | The camera moves one hundred units per second. | `fps.test.ts::configSpeed` |
| T-209 | GAME-FPS-R003.1 | Contract | Move the mouse to set pitch to one hundred degrees. | The pitch stays at ninety degrees. | `fps.test.ts::pitchClamp` |

## Negative and boundary cases

- T-203: Mouse moves vertically only. The yaw must not change.
- T-205: Ray targets a tile at elevation zero. The hit must still return correctly.
- T-206: Camera is already in the air. Jump must not reset the vertical velocity to zero mid-air.

## Quality and release proof

Run `npx vitest run tests/input.test.ts` on the `tests/` directory.
