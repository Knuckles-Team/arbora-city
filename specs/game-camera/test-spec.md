# GAME-CAMERA — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CAMERA-R001 | Contract | Enable first-person. | Camera positioned at player head. | `camera/test-001.ts` |
| T-1002 | GAME-CAMERA-R002 | Contract | Enable third-person. | Camera positioned behind player. | `camera/test-002.ts` |
| T-1003 | GAME-CAMERA-R003 | Contract | Change FOV. | Field of view adjusted. | `camera/test-003.ts` |
| T-1004 | GAME-CAMERA-R004 | Contract | Trigger shake. | Camera shakes. | `camera/test-004.ts` |
| T-1005 | GAME-CAMERA-R005 | Contract | Rotate camera. | Camera rotates smoothly. | `camera/test-005.ts` |
| T-1006 | GAME-CAMERA-R006 | Contract | Set a target. | Camera follows target. | `camera/test-006.ts` |
| T-1007 | GAME-CAMERA-R007 | Contract | Rotate camera. | Camera angles clamped. | `camera/test-007.ts` |
| T-1008 | GAME-CAMERA-R008 | Contract | Switch view mode. | View transitions smoothly. | `camera/test-008.ts` |
