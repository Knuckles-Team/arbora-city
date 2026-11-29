# GAME-BUILDING-ROTATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDING-ROTATION-R001 | Unit | Exercise the behaviour of: Rotate piece 90 degrees. | The case passes and the game state matches the row. | `tests/game/building-rotation/rotate-piece-90.test.ts::rotate_piece_90_degrees` (planned) |
| T-1002 | GAME-BUILDING-ROTATION-R002 | Unit | Exercise the behaviour of: Flip piece horizontally. | The case passes and the game state matches the row. | `tests/game/building-rotation/flip-piece-horizontally.test.ts::flip_piece_horizontally` (planned) |
| T-1003 | GAME-BUILDING-ROTATION-R003 | Unit | Exercise the behaviour of: Flip piece vertically. | The case passes and the game state matches the row. | `tests/game/building-rotation/flip-piece-vertically.test.ts::flip_piece_vertically` (planned) |
| T-1004 | GAME-BUILDING-ROTATION-R004 | Unit | Exercise the behaviour of: Resize piece. | The case passes and the game state matches the row. | `tests/game/building-rotation/resize-piece.test.ts::resize_piece` (planned) |
| T-1005 | GAME-BUILDING-ROTATION-R005 | Unit | Exercise the behaviour of: Rotate free-form. | The case passes and the game state matches the row. | `tests/game/building-rotation/rotate-free-form.test.ts::rotate_free_form` (planned) |
