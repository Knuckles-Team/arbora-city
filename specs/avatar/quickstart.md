# CITY-AVATAR — Quickstart

The shortest path that shows the avatar working.

1. Build the package: `pnpm run build`.
2. Run the served proofs: `pnpm run test:e2e -- physics camera presence animation`.
3. The scenario `e2e/physics.browser.ts::walk_drive_sail_fly_and_enter` walks, drives, sails, flies and enters a building.
4. The scenario `e2e/camera.browser.ts::every_mode_frames_without_clipping` visits each camera mode beside a wall.
5. The scenario `e2e/presence.browser.ts::two_people_see_each_other_move` opens two pages as two users.
6. The scenario `e2e/animation.browser.ts::avatar_clips_follow_state` scripts the avatar through each locomotion state and reads the active clip.
