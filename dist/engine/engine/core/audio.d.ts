/**
 * @file audio.ts
 * @description Sound that changes with zoom (CITY-AUDIO-R001) and
 * district-based ambient layers (CITY-WORLD-R055).
 * Ambience is synthesized live: filtered noise and low oscillators, no
 * Ambience is synthesized live: filtered noise and low oscillators, no
 * sample files. The mix crossfades by camera height: city hum and wind
 * from high above, birds, traffic and footsteps at street level, room tone
 * and voices indoors. Events have cues: a siren for a failure, a bell for
 * a completed task, a horn for a ship at the exchange. The engine starts
 * muted and begins only after a user gesture calls `enable()`. The mix is a
 * pure function of the camera, so it is tested without any audio hardware.
 */
import { type Prng } from './prng';
export type AudioLayer = 'city' | 'street' | 'room';
/** District types for the R055 district-layer mix table. */
export type DistrictType = 'residential' | 'commercial' | 'industrial' | 'park' | 'waterfront' | 'civic';
/** Camera heights (metres) where the mix is fully city and fully street. */
export declare const ZOOM_BANDS: {
    readonly cityAbove: 60;
    readonly streetBelow: 8;
};
/** The camera height assumed when no 3D camera exists (the 2D schematic is the city level). */
export declare const AUDIO_OVERVIEW_HEIGHT = 100;
/** The ambient sources and how strongly each layer carries them. */
export declare const SOURCE_WEIGHTS: Readonly<Record<string, Readonly<Record<AudioLayer, number>>>>;
export declare const SOURCES: string[];
/** The layer gains for a camera: they always sum to 1, so the mix never jumps or clips. */
export declare function layerGains(cameraHeight: number, indoors: boolean): Record<AudioLayer, number>;
/** Per-source gain for a camera: the layer gains weighted by the source table. */
export declare function mixFor(cameraHeight: number, indoors: boolean): Record<string, number>;
/** R055: Per-source gain for a camera in a specific district. Combines the zoom-layer mix
 * with the district-specific ambient table so each district type carries characteristic sounds.
 * A small district perturbation (5%) is blended in without disrupting the zoom-layer balance. */
export declare function mixForDistrict(cameraHeight: number, indoors: boolean, district: DistrictType): Record<string, number>;
export interface Cue {
    name: 'siren' | 'bell' | 'horn' | 'train' | 'aircraft';
    /** Note frequencies in Hz, played in order. */
    notes: readonly number[];
    /** Seconds per note. */
    step: number;
}
/** The event cues. The horn waits on a ship-arrival event the exchange will emit (R035). */
export declare const CUES: Readonly<Record<string, Cue | undefined>>;
/** The slice of the Web Audio API the engine uses, so a test can fake it. */
export interface AudioNodeLike {
    connect(to: unknown): unknown;
    disconnect?(): void;
}
export interface GainLike extends AudioNodeLike {
    gain: {
        value: number;
        setTargetAtTime(v: number, t: number, tc: number): void;
    };
}
export interface AudioContextLike {
    currentTime: number;
    sampleRate: number;
    destination: unknown;
    state?: string;
    resume?(): Promise<void>;
    close?(): Promise<void>;
    createGain(): GainLike;
    createBuffer(ch: number, len: number, rate: number): {
        getChannelData(c: number): Float32Array;
    };
    createBufferSource(): AudioNodeLike & {
        buffer: unknown;
        loop: boolean;
        start(t?: number): void;
        stop(t?: number): void;
    };
    createBiquadFilter(): AudioNodeLike & {
        type: string;
        frequency: {
            value: number;
        };
    };
    createOscillator(): AudioNodeLike & {
        type: string;
        frequency: {
            value: number;
        };
        start(t?: number): void;
        stop(t?: number): void;
    };
}
/**
 * Per-district ambient mix: each district type carries characteristic sounds.
 * Values are source gain multipliers blended into the zoom-layer mix.
 */
export declare const DISTRICT_MIX: Readonly<Record<DistrictType, Readonly<Record<string, number>>>>;
/** The master gain when enabled; the whole mix stays well under clipping. */
export declare const MASTER_GAIN = 0.25;
export interface AudioEngine {
    readonly enabled: boolean;
    enable(): Promise<void>;
    disable(): void;
    update(cameraHeight: number, indoors: boolean): void;
    /** R055: Update with a district type for ambient layer mixing. */
    updateDistrict(district: DistrictType): void;
    cue(eventType: string): Cue | null;
    dispose(): void;
}
export declare function createAudioEngine(makeContext: () => AudioContextLike | null, prng?: Prng, defaultDistrict?: DistrictType): AudioEngine;
//# sourceMappingURL=audio.d.ts.map