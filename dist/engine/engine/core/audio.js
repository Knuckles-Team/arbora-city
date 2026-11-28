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
// spec: CITY-AUDIO-R001, CITY-WORLD-R055
import { mulberry32, DEFAULT_SEED } from './prng';
/** Camera heights (metres) where the mix is fully city and fully street. */
export const ZOOM_BANDS = { cityAbove: 60, streetBelow: 8 };
/** The camera height assumed when no 3D camera exists (the 2D schematic is the city level). */
export const AUDIO_OVERVIEW_HEIGHT = 100;
/** The ambient sources and how strongly each layer carries them. */
export const SOURCE_WEIGHTS = {
    hum: { city: 1, street: 0.2, room: 0 },
    wind: { city: 1, street: 0.25, room: 0 },
    surf: { city: 0.4, street: 0.3, room: 0 },
    rain: { city: 0.3, street: 0.3, room: 0.1 },
    traffic: { city: 0.15, street: 1, room: 0 },
    crowd: { city: 0, street: 0.8, room: 0.1 },
    birds: { city: 0, street: 1, room: 0 },
    footsteps: { city: 0, street: 1, room: 0.2 },
    roomTone: { city: 0, street: 0, room: 1 },
    voices: { city: 0, street: 0, room: 0.9 },
};
export const SOURCES = Object.keys(SOURCE_WEIGHTS);
/** The layer gains for a camera: they always sum to 1, so the mix never jumps or clips. */
export function layerGains(cameraHeight, indoors) {
    if (indoors)
        return { city: 0, street: 0, room: 1 };
    const { cityAbove, streetBelow } = ZOOM_BANDS;
    const t = Math.min(1, Math.max(0, (cameraHeight - streetBelow) / (cityAbove - streetBelow)));
    return { city: t, street: 1 - t, room: 0 };
}
/** Per-source gain for a camera: the layer gains weighted by the source table. */
export function mixFor(cameraHeight, indoors) {
    const g = layerGains(cameraHeight, indoors);
    const out = {};
    for (const s of SOURCES) {
        const w = SOURCE_WEIGHTS[s];
        out[s] = g.city * w.city + g.street * w.street + g.room * w.room;
    }
    return out;
}
/** R055: Per-source gain for a camera in a specific district. Combines the zoom-layer mix
 * with the district-specific ambient table so each district type carries characteristic sounds.
 * A small district perturbation (5%) is blended in without disrupting the zoom-layer balance. */
export function mixForDistrict(cameraHeight, indoors, district) {
    const baseMix = mixFor(cameraHeight, indoors);
    const districtMix = DISTRICT_MIX[district];
    const out = { ...baseMix };
    for (const s of SOURCES) {
        const dWeight = districtMix[s] ?? 0;
        out[s] = baseMix[s] * 0.95 + dWeight * 0.05;
    }
    return out;
}
/** The event cues. The horn waits on a ship-arrival event the exchange will emit (R035). */
export const CUES = {
    'task.failed': { name: 'siren', notes: [660, 880, 660, 880], step: 0.35 },
    'task.done': { name: 'bell', notes: [1318], step: 0.6 },
    'ship.arrived': { name: 'horn', notes: [98, 98], step: 0.7 },
    // R055: new vehicle event cues
    'vehicle.train': { name: 'train', notes: [440, 440, 880], step: 0.25 },
    'vehicle.aircraft': { name: 'aircraft', notes: [220, 330, 220], step: 0.4 },
    'vessel.horn': { name: 'horn', notes: [78, 78, 156], step: 0.8 },
};
/** Per-source synthesis recipe: filtered noise at a centre frequency, or a low oscillator. */
const RECIPES = {
    hum: { osc: 55 },
    wind: { noiseHz: 400 },
    surf: { noiseHz: 250 },
    rain: { noiseHz: 5000 },
    traffic: { noiseHz: 180 },
    crowd: { noiseHz: 900 },
    birds: { osc: 2600 },
    footsteps: { noiseHz: 1200 },
    roomTone: { osc: 120 },
    voices: { noiseHz: 600 },
};
// --- R055: District-based ambient layers ---
/**
 * Per-district ambient mix: each district type carries characteristic sounds.
 * Values are source gain multipliers blended into the zoom-layer mix.
 */
export const DISTRICT_MIX = {
    residential: { crowd: 0.6, voices: 0.5, birds: 0.3, traffic: 0.2, footsteps: 0.4, roomTone: 0.1 },
    commercial: { crowd: 0.9, voices: 0.7, traffic: 0.6, footsteps: 0.5, roomTone: 0.2 },
    industrial: { hum: 0.8, traffic: 0.7, wind: 0.3, roomTone: 0.1 },
    park: { birds: 0.8, wind: 0.4, crowd: 0.2, footsteps: 0.3, roomTone: 0.05 },
    waterfront: { surf: 0.8, birds: 0.5, wind: 0.3, traffic: 0.1, crowd: 0.3 },
    civic: { crowd: 0.5, voices: 0.4, birds: 0.2, traffic: 0.3, roomTone: 0.15 },
};
/** The master gain when enabled; the whole mix stays well under clipping. */
export const MASTER_GAIN = 0.25;
export function createAudioEngine(makeContext, prng = mulberry32(DEFAULT_SEED), defaultDistrict = 'residential') {
    let ctx = null;
    let master = null;
    const sources = new Map();
    let enabled = false;
    let last = { height: 100, indoors: false };
    let district = defaultDistrict;
    function build(c) {
        master = c.createGain();
        master.gain.value = 0;
        master.connect(c.destination);
        for (const s of SOURCES) {
            const g = c.createGain();
            g.gain.value = 0;
            g.connect(master);
            sources.set(s, g);
            const r = RECIPES[s];
            if (r.osc !== undefined) {
                const o = c.createOscillator();
                o.type = 'sine';
                o.frequency.value = r.osc;
                o.connect(g);
                o.start();
            }
            else {
                const len = Math.floor(c.sampleRate * 2);
                const buf = c.createBuffer(1, len, c.sampleRate);
                const data = buf.getChannelData(0);
                for (let i = 0; i < len; i++)
                    data[i] = prng() * 2 - 1;
                const src = c.createBufferSource();
                src.buffer = buf;
                src.loop = true;
                const f = c.createBiquadFilter();
                f.type = 'bandpass';
                f.frequency.value = r.noiseHz ?? 500;
                src.connect(f);
                f.connect(g);
                src.start();
            }
        }
    }
    function apply() {
        if (!ctx || !master)
            return;
        master.gain.setTargetAtTime(enabled ? MASTER_GAIN : 0, ctx.currentTime, 0.3);
        // R055: district is always a DistrictType (non-empty string literal union)
        const mix = mixForDistrict(last.height, last.indoors, district);
        for (const [s, g] of sources)
            g.gain.setTargetAtTime(enabled ? mix[s] : 0, ctx.currentTime, 0.5);
    }
    return {
        get enabled() {
            return enabled;
        },
        async enable() {
            if (!ctx) {
                ctx = makeContext();
                if (!ctx)
                    return;
                build(ctx);
            }
            await ctx.resume?.();
            enabled = true;
            apply();
        },
        disable() {
            enabled = false;
            apply();
        },
        update(cameraHeight, indoors) {
            last = { height: cameraHeight, indoors };
            apply();
        },
        updateDistrict(d) {
            district = d;
            apply();
        },
        cue(eventType) {
            const cue = CUES[eventType] ?? null;
            if (!cue || !enabled || !ctx || !master)
                return cue && enabled ? cue : null;
            const c = ctx;
            if (cue.name === 'train') {
                // Train horn: rhythmic deep chug
                cue.notes.forEach((hz, i) => {
                    const o = c.createOscillator();
                    o.type = 'square';
                    o.frequency.value = hz;
                    const g = c.createGain();
                    g.gain.value = 0.2;
                    const f = c.createBiquadFilter();
                    f.type = 'lowpass';
                    f.frequency.value = 800;
                    o.connect(f);
                    f.connect(g);
                    g.connect(master);
                    o.start(c.currentTime + i * cue.step);
                    o.stop(c.currentTime + (i + 1) * cue.step);
                });
            }
            else if (cue.name === 'aircraft') {
                // Aircraft flyover: sweeping whine
                const o = c.createOscillator();
                o.type = 'sawtooth';
                const freq = o.frequency;
                freq.setValueAtTime(220, c.currentTime);
                freq.linearRampToValueAtTime(880, c.currentTime + 0.6);
                freq.linearRampToValueAtTime(220, c.currentTime + 1.2);
                const g = c.createGain();
                g.gain.value = 0.15;
                const f = c.createBiquadFilter();
                f.type = 'bandpass';
                f.frequency.value = 500;
                o.connect(f);
                f.connect(g);
                g.connect(master);
                o.start();
                o.stop(c.currentTime + 1.2);
            }
            else {
                cue.notes.forEach((hz, i) => {
                    const o = c.createOscillator();
                    o.type = cue.name === 'horn' ? 'sawtooth' : 'sine';
                    o.frequency.value = hz;
                    const g = c.createGain();
                    g.gain.value = 0.3;
                    o.connect(g);
                    g.connect(master);
                    o.start(c.currentTime + i * cue.step);
                    o.stop(c.currentTime + (i + 1) * cue.step);
                });
            }
            return cue;
        },
        dispose() {
            enabled = false;
            sources.clear();
            master = null;
            void ctx?.close?.();
            ctx = null;
        },
    };
}
//# sourceMappingURL=audio.js.map