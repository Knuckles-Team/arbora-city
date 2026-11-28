/**
 * @file characters.ts
 * @description The shared character rig (OVERSTORY-DESIGN-R012.4): every
 * character in every scene is a skinned mesh on one shared rig with a
 * blended clip set — idle, walk, run, work, carry, talk, celebrate and fail.
 * Clips crossfade in at most 0.25 s, foot speed matches travel speed (no foot
 * sliding), turns are eased, and a character is never frozen in a bind pose.
 * The library owns the clip binding, the crossfade policy and the walk-speed
 * measurement; the consumer's scene module drives movement along its road
 * graph and maps its states to clips.
 */
import * as THREE from 'three';
/** The blended clip set (R012.4): every character carries all eight. */
export declare const CLIP_SET: readonly ['idle', 'walk', 'run', 'work', 'carry', 'talk', 'celebrate', 'fail'];
export type ClipId = (typeof CLIP_SET)[number];
/** The crossfade ceiling (R012.4): clips crossfade in at most 0.25 s. */
export declare const MAX_CROSSFADE_S = 0.25;
/** One rig binding: the shared rig's clip set, ready to play. */
export type RigClips = Record<ClipId, THREE.AnimationClip>;
/**
 * The city's agent state → clip mapping (R012.4): the state a character is
 * in plays exactly one clip from the shared set. A character with no state
 * still plays `idle` — it is never frozen in a bind pose.
 */
export declare const STATE_CLIP: Record<string, ClipId>;
/** The clip an agent state plays (R012.4); unknown states fall back to idle. */
export declare function stateToClip(state: string): ClipId;
/**
 * Bind the shared rig's clip set to a mixer (R012.4): every clip in
 * CLIP_SET is registered and the `idle` clip starts at weight 1, so the
 * character is never frozen in a bind pose. Throws when a clip is missing —
 * a rig without the full clip set fails the bar loudly, not silently.
 */
export declare function bindRig(mixer: THREE.AnimationMixer, clips: Partial<RigClips>, once?: ClipId[]): THREE.AnimationAction[];
export interface ClipBlenderApi {
    /** Switch the character to the clip a state plays, crossfading in at most MAX_CROSSFADE_S. */
    playState(state: string): void;
    /** The clip currently at the highest weight, or null before the first update. */
    current(): ClipId | null;
    /** One frame of the mixer (call with real dt, seconds). */
    update(dtS: number): void;
    dispose(): void;
}
/**
 * The bounded crossfade policy (R012.4): switching states crossfades the
 * previous clip out and the new one in over at most 0.25 s — the fade
 * duration is clamped to the ceiling no matter how long the clips are, so
 * the scene can never linger in a mixed state longer than the bar allows.
 */
export declare function createClipBlender(mixer: THREE.AnimationMixer, clips: RigClips, once?: ClipId[]): ClipBlenderApi;
/**
 * The walk speed a clip actually carries (R012.4: foot speed matches travel
 * speed). Measured from the clip itself: the average forward displacement
 * per second over its root position track (falling back to the first
 * position track that moves). Returns null when the clip does not displace
 * anything (a pure in-place cycle) — the consumer then drives travel at the
 * clip's stride, keeping the feet under the body.
 */
export declare function clipWalkSpeed(clip: THREE.AnimationClip): number | null;
/**
 * The travel speed that matches a clip's foot speed (R012.4): the measured
 * clip speed, or the consumer's declared walk speed when the clip is an
 * in-place cycle. `declared` is the speed the consumer would use; the
 * error between the two is what the bound test keeps under 10 %.
 */
export declare function travelSpeedFor(clip: THREE.AnimationClip, declared: number): number;
/**
 * Find the rig's bones by semantic role (first alias present wins). The
 * rig's own names win over the generic fallbacks, so the same completion
 * works across rigs.
 */
export declare function findRigBones(rigRoot: THREE.Object3D): Record<string, THREE.Bone>;
/**
 * Complete a shared rig's bundled clips into the full eight-clip set
 * (R012.4). `rigRoot` is the loaded rig's scene node (its bones must be
 * in their rest pose — call this before any mixer has played), and
 * `bundled` the clips the file ships. Returns the full `RigClips`; throws
 * when a locomotion clip (idle/walk/run) is missing — a rig without its
 * locomotion core fails the bar loudly, not silently.
 */
export declare function completeClipSet(rigRoot: THREE.Object3D, bundled: THREE.AnimationClip[]): RigClips;
//# sourceMappingURL=characters.d.ts.map