/**
 * Spatial audio engine — synthesized Web Audio API sounds.
 *
 * All audio is generated at runtime (oscillators + buffers). No audio files
 * ship with the city (CITY-R004).  The engine starts on first user gesture
 * (browser autoplay policy) and exposes volume / mute controls for the UI.
 *
 * @see specs/audio/spec.md
 */
export interface AudioHandle {
    ctx: AudioContext;
    dest: AudioDestinationNode;
    compressor: DynamicsCompressorNode;
    analyser: AnalyserNode;
}
export type AudioType = "ambient" | "ping" | "chime" | "buzz" | "click" | "siren" | "engine" | "wind";
export declare function startEngineSound(charId: string, speed: number): void;
export declare function updateEngineSound(charId: string, speed: number): void;
export declare function stopEngineSound(charId: string): void;
/**
 * Initialise the audio engine.
 *
 * Creates the Web Audio graph, sets up a master bus with compression and
 * analyser, and builds per-type spatial buses.  Must be called from a user
 * gesture handler (browser autoplay policy).
 *
 * @returns Promise resolving to the audio handle.
 *
 * @caption audio-init — Web Audio graph initialised; district ambient beds
 *   configured for day/night morphing. See accessibility captions.
 */
export declare function init(): Promise<AudioHandle>;
/**
 * Tick the audio engine each frame.  Handles ambient bed transitions.
 *
 * @param dt — real seconds since last tick.
 *
 * @caption audio-tick — Engine advanced by {dt} seconds; ambient district
 *   updated. See accessibility captions.
 */
export declare function tick(dt: number): void;
/**
 * Set the volume for a given audio type.  Persists to localStorage.
 *
 * @param type — the audio type to adjust.
 * @param vol — 0 (silent) to 1 (full).
 *
 * @caption audio-volume — {type} volume set to {vol}x.
 */
export declare function setVolume(type: string, vol: number): void;
/**
 * Play a siren sound for a given service type at a given urgency level.
 *
 * @param type — "fire" | "police" | "ambulance" | "alert".
 * @param level — 0 (quiet) to 1 (full wail).
 *
 * @caption audio-siren — {type} siren wailing at level {level}.
 */
export declare function playSiren(type: string, level: number): void;
/**
 * Play a short notification tone.
 *
 * @param type — "ping" (tool-start), "chime" (success), "buzz" (failure), "click" (commit).
 *
 * @caption audio-tone — {type} notification tone played.
 */
export declare function playNotification(type: AudioType): void;
/**
 * Play a spatially-panned sound at a given offset from the listener.
 *
 * @param type — audio type.
 * @param dx — lateral offset in metres (positive = right).
 * @param dz — forward offset in metres (positive = in front).
 * @param vol — volume at source (0-1).
 * @param duration — duration in seconds (default 0.2).
 *
 * @caption audio-spatial — {type} sound at {dx}m right, {dz}m forward.
 */
export declare function playSpatial(type: AudioType, dx: number, dz: number, vol: number, duration?: number): void;
/**
 * Check if audio is muted.
 *
 * @returns true if muted.
 */
export declare function isMuted(): boolean;
/**
 * Toggle mute state.  Persists across simulation restarts.
 *
 * @caption audio-mute-toggle — Mute switched {muted ? "on" : "off"}.
 */
export declare function toggleMute(): void;
/**
 * Restore mute state from localStorage on boot.
 */
export declare function restoreMute(): void;
export declare function setClockForAudio(clock: number): void;
//# sourceMappingURL=audio.d.ts.map