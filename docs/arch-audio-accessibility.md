# Audio Architecture and Accessibility at 7 Scales

> **Document Type:** Architectural Challenge — Audio & Accessibility
> **Scope:** All 7 spatial scales (Galaxy → Solar System → Planet → City → Interior → Room → Sub-room), all player devices, all disability categories
> **Audience:** Audio engineers, accessibility architects, game systems designers
> **Key Dependencies:** `CITY-ARCH` (performance budgets), `CITY-MULTISCALE` (scale definitions, warp speed), `CITY-PLANET` (planet audio — atmospheric sounds), `CITY-WORLD` (city audio — engine noise, traffic, sirens), `CITY-AUDIO` (spatial audio — audio bed, engine sounds, sirens), `CITY-ACCESS` (accessibility — keyboard reach, color-encoding, captions)
> **Status:** DRAFT — TODO markers for unresolved decisions

---

## Table of Contents

1. [Audio at 7 Scales](#1-audio-at-7-scales)
2. [Procedural Audio Generation](#2-procedural-audio-generation)
3. [Space Silence Problem](#3-space-silence-problem)
4. [Audio Transitions Between Scales](#4-audio-transitions-between-scales)
5. [Visual Impairment Accessibility](#5-visual-impairment-accessibility)
6. [Motor Impairment Accessibility](#6-motor-impairment-accessibility)
7. [Cognitive Impairment Accessibility](#7-cognitive-impairment-accessibility)
8. [Audio + Accessibility Integration](#8-audio--accessibility-integration)
9. [Audio Memory Budget](#9-audio-memory-budget)
10. [Multiplayer Audio](#10-multiplayer-audio)
- [Appendix A: Glossary](#appendix-a-glossary)
- [Appendix B: TODO Registry](#appendix-b-todo-registry)
- [Appendix C: Acoustics Reference](#appendix-c-acoustics-reference)

---

## 1. Audio at 7 Scales

### 1.1 Overview — The 7-Scale Audio Problem

Audio must function correctly across 7 distinct spatial and auditory scales, each with radically different acoustic characteristics, sound sources, processing requirements, and dynamic ranges. The challenge is not simply having different sounds at each scale — it is creating a **single coherent audio system** that handles a dynamic range spanning **7+ orders of magnitude** in distance, intensity, frequency content, and spatial processing complexity.

At each scale, the player's auditory experience is fundamentally different:

| Scale | Distance Range | Typical Sources | Acoustic Character | Spatial Audio Need |
|-------|---------------|-----------------|-------------------|-------------------|
| **Galaxy** | Light-years | Cosmic background hum, fleet comms | Near-silent, sparse, ambient | Minimal — sources are essentially omnidirectional |
| **Solar System** | 100 m – 1,000 km | Engine hum, comms, station alerts, gentle cosmic sounds | Low ambient hum, distant sources, Doppler-heavy | Medium — directional comms and ship tracking |
| **Planet Approach** | 10 km – 100 km | Atmospheric entry roar, wind, engine, entry heating, telemetry alarms | Loud, turbulent, frequency-dependent filtering, Doppler-heavy | High — atmospheric directionality matters |
| **Planet Surface** | 10 m – 50 km | Weather, wildlife, wind, geological activity, distant vehicles | Mixed frequency, environmental, wind-masked, atmospheric absorption | High — terrain occlusion, wind masking |
| **City** | 1 m – 5 km | Engines, traffic, construction, people, sirens, music, advertisements | Dense, layered, directional, urban reflections | Very High — HRTF binaural 3D required |
| **Interior** | 0.1 m – 20 m | Room acoustics, close-up equipment, footsteps, HVAC, door operation | Reverberant, filtered, intimate, material-dependent | Very High — room impulse response critical |
| **Room** (Sub-room) | 0.05 m – 3 m | Page turning, clock ticking, breathing, whisper, keyboard clicks, cup clinks | Extremely intimate, high detail, near-field, breathing-level dynamics | Critical — near-field binaural, HRTF peak performance |

**Core tension:** Standard game audio engines are built for a single scale (typically city/room scale). A system that spans from light-years to centimeters must handle:

- Distance attenuation from **0.05 meters to light-years** (a factor of ~10^16 in distance).
- Spatial audio resolution from sub-centimeter accuracy (room scale) to horizon-scale directional estimation (galaxy scale).
- Frequency response from sub-bass engine rumble (20 Hz) at planet scale to near-ultrasonic interface clicks (20 kHz) at room scale.
- Doppler shifts from **warp-speed relativistic effects** at solar/galaxy scale to **walking-speed micro-shifts** at room scale.
- Occlusion/obstruction at city/room scale vs. **nothing** at galaxy/space scale (vacuum).
- Reverb/room impulse response at room/interior scale vs. **infinite decay** (or zero, in vacuum) at space scales.

### 1.2 Audio Engine Architecture

Three candidate approaches are evaluated below.

#### Approach A — Web Audio API Only

Uses the native Web Audio API exclusively: `AudioBufferSourceNode`, `GainNode`, `BiquadFilterNode`, `ConvolverNode`, `PannerNode`, `WaveShaperNode`, `OscillatorNode`.

**Strengths:**
- Built into every modern browser — zero additional dependencies.
- Mature, well-tested, hardware-accelerated on most platforms.
- `PannerNode` with `PannerNode.panningModel = 'HRTF'` provides 3D binaural audio for room/city scale.
- `ConvolverNode` enables realistic reverb via impulse response convolution.
- `BiquadFilterNode` enables frequency filtering (low-pass, high-pass, band-pass) for atmospheric absorption, suit filtering, etc.
- Low-level access to the audio graph — maximum control within the Web Audio paradigm.

**Weaknesses:**
- No built-in multi-scale awareness. Every scale transition, distance culling, and procedural modulation must be hand-coded.
- No built-in source pooling, scheduling, or priority management — all manual.
- No built-in procedural generation — oscillators are limited (sine, square, sawtooth, triangle only).
- `PannerNode` does not support dynamic HRTF switching (HRTF is computed once at creation).
- Performance: each active audio node incurs scheduler overhead; thousands of simultaneous sources will choke the main thread.
- Mobile Safari has historically been more restrictive with Web Audio — autoplay, resume-on-interaction, and audio session management are tricky.

**CPU cost:**
| Operation | Approximate CPU |
|-----------|----------------|
| AudioBufferSourceNode (playback) | 0.05–0.2% |
| GainNode (volume) | Negligible |
| BiquadFilterNode (2nd-order) | 0.01–0.05% |
| PannerNode (HRTF) | 0.1–0.5% |
| ConvolverNode (2s IR, 48kHz stereo) | 1.0–2.5% |
| OscillatorNode | 0.02–0.1% |
| AudioWorklet (custom) | 0.1–5% (depends on algorithm) |

**Memory cost:**
- Each audio buffer: file size (e.g., 44.1 kHz, 16-bit, stereo, 60s ≈ 10 MB uncompressed; ~2–3 MB OGG Vorbis).
- PannerNode HRTF mesh: ~2–5 MB per listener (cached once).
- Total engine overhead (nodes, buffers, scheduler): ~50–150 MB.

#### Approach B — Custom Audio Engine

A bespoke audio engine written from scratch, potentially using AudioWorklet for DSP, custom scheduling, custom spatialization.

**Strengths:**
- Full control over every aspect: scheduling, mixing, spatialization, procedural generation, multi-scale awareness, culling, LOD.
- Can be optimized for the specific needs of the game (e.g., aggressive culling at galaxy scale, detailed spatial audio at room scale).
- No browser dependency — works on any platform with a WebAudio-compatible backend or native audio (WASM).

**Weaknesses:**
- Extremely high development cost — audio is hard to get right, and hard to get right across platforms.
- Must handle edge cases that Web Audio API solved years ago (cross-browser compatibility, mobile quirks, memory management).
- Risk of under-engineering or over-engineering.
- Audio engine bugs are highly visible and immediately disruptive to the player experience.

**CPU cost:** Depends entirely on implementation. A naive implementation could easily be 2–3× the cost of Web Audio API. A well-optimized, bespoke engine running on AudioWorklet could match or beat Web Audio API for common operations but would struggle with convolver (which Web Audio often offloads to a separate thread).

**Memory cost:** Similar or lower than Web Audio API for active buffers, but the engine itself may require more overhead (custom allocators, scheduling structures, HRTF data).

#### Approach C — Hybrid (Recommended)

Use Web Audio API for base audio mixing, filtering, effects, and playback. Build a custom engine layer on top that handles:

- **Multi-scale awareness:** Understanding which sources are relevant at each scale.
- **Spatial audio augmentation:** Custom 3D positioning logic that enhances Web Audio's `PannerNode`, including distance-based filtering, atmospheric absorption, scale-aware panning.
- **Procedural audio synthesis:** AudioWorklet-based oscillators, noise generators, granular synthesis for procedural ambient sounds, engine sounds, and weather.
- **Source management:** Pooling, culling, priority-based mixing, LOD.
- **Scheduling:** Future-scheduled events, procedural event triggers (e.g., random footsteps, intermittent weather).
- **Transitions:** Crossfading between scales, Doppler effects at warp speed, atmospheric entry/exit audio blending.
- **Accessibility:** Sonification, TTS integration, audio description playback.

**Architecture:**

```
┌─────────────────────────────────────────────────────┐
│                  Hybrid Audio Engine                  │
├─────────────────────────────────────────────────────┤
│  Multi-Scale Manager                                │
│  ├─ Scale detection (galaxy → room)                  │
│  ├─ Source culling per scale                         │
│  └─ Crossfade coordination                           │
├─────────────────────────────────────────────────────┤
│  Spatial Audio Engine                                 │
│  ├─ HRTF-enhanced panning                            │
│  ├─ Distance attenuation model                       │
│  ├─ Atmospheric absorption filter                     │
│  ├─ Occlusion/obstruction                            │
│  └─ Doppler/Warp shift                               │
├─────────────────────────────────────────────────────┤
│  Procedural Audio Generator                           │
│  ├─ Granular synthesis (ambient, weather)             │
│  ├─ Oscillator + filter synthesis (engines)          │
│  ├─ Noise generators (wind, static)                  │
│  └─ Procedural event scheduler                        │
├─────────────────────────────────────────────────────┤
│  Web Audio API (base layer)                           │
│  ├─ AudioBufferSourceNode (sample playback)          │
│  ├─ PannerNode (3D positioning)                      │
│  ├─ ConvolverNode (reverb)                           │
│  ├─ BiquadFilterNode (filtering)                     │
│  ├─ GainNode (mixing)                                │
│  └─ OscillatorNode (basic synthesis)                 │
├─────────────────────────────────────────────────────┤
│  AudioWorklet (custom DSP)                            │
│  ├─ Custom reverb algorithms                         │
│  ├─ Procedural audio algorithms                      │
│  ├─ Audio analysis (VU meters, spectrograms)         │
│  └─ Custom spatial processing                        │
└─────────────────────────────────────────────────────┘
```

**CPU cost (hybrid):**

| Operation | Base (Web Audio) | Custom Layer Overhead | Total |
|-----------|-----------------|----------------------|-------|
| Sample playback + panning | 0.1–0.3% | 0.05–0.1% | 0.15–0.4% |
| Sample playback + HRTF panning | 0.2–0.5% | 0.05–0.1% | 0.25–0.6% |
| Sample playback + reverb | 1.1–2.7% | 0.05–0.1% | 1.15–2.8% |
| Procedural engine (osc + noise) | 0.02–0.1% (osc) | 0.3–1.0% (worklet) | 0.32–1.1% |
| Procedural weather (granular) | N/A | 2–8% (worklet) | 2–8% |
| Convolutive reverb (custom) | N/A | 3–10% (worklet) | 3–10% |
| Source management (culling, scheduling) | Negligible | 0.1–0.5% | 0.1–0.5% |

**Memory cost (hybrid):**

| Component | Size |
|-----------|------|
| Web Audio API base | 50–150 MB |
| HRTF meshes (per listener) | 2–5 MB × 1 listener |
| AudioWorklet module | 0.5–2 MB |
| Audio buffers (pre-loaded) | 200–500 MB (compressed) |
| Source management structures | 10–30 MB |
| **Total (pre-loaded audio)** | **262–687 MB** |
| **Total (procedural only)** | **62–187 MB** |

### 1.3 Spatial Audio at Each Scale

#### Galaxy Scale — Minimal Spatial Audio

At galaxy scale, sources are so distant that spatial audio is effectively meaningless. A star cluster is not "left" or "right" — it is "there." The player has no meaningful sense of where a source is beyond "is it in my general direction?"

**Implementation:**
- Use **omnidirectional gain** for all galaxy-scale sources — no panning.
- A subtle **directional bias** can be applied based on ship orientation: sounds from the "front" hemisphere are at -3 dB relative to the "rear" hemisphere. This gives a weak directional hint without being misleading.
- Fleet comms from specific locations can use a **broad azimuth panning** (±30°) rather than precise 3D positioning.
- The "cosmic hum" is completely omnidirectional — a mono signal panned equally to both channels.

**TODO:** Determine whether a front/back directional bias is useful or distracting. Playtest required.

#### Solar System Scale — Moderate Spatial Audio

At solar system scale, sources are at measurable distances (kilometers to hundreds of kilometers). Direction matters — a ship approaching from the port side is a different situation than one approaching from starboard.

**Implementation:**
- Use `PannerNode` with HRTF panning for all significant sources (ships, stations, comms beacons).
- Distance attenuation applies: `-6 dB per doubling of distance` (inverse square law).
- Sources beyond 500 km: reduce spatial resolution (wider panning angle, less precise positioning). This is realistic — you cannot accurately localize a sound 200 km away.
- Doppler shift for moving sources (ships approaching/receding).

**TODO:** Define the distance at which spatial resolution degrades (recommendation: 500 km → ±15° precision; 1000 km → ±30°; 5000 km → ±90°).

#### Planet Approach Scale — High Spatial Audio

At planet approach, the player is descending through atmosphere. Spatial audio becomes critical:
- Wind direction (where the strongest turbulence is coming from).
- Engine noise direction (which engine is vibrating the ship).
- Navigation beacon direction (VOR-style audio guidance).
- Lightning/thermal disturbance direction (for weather avoidance).

**Implementation:**
- Full HRTF 3D panning for all sources.
- **Atmospheric filtering:** High frequencies attenuated with distance (realistic atmospheric absorption). A sound 50 km away through dense atmosphere loses most content above 2 kHz.
- **Terrain occlusion:** Mountains, clouds, and atmospheric layers block or scatter sound. Implement a simple occlusion test (ray-cast through terrain/atmosphere).
- **Doppler shift:** Significant at approach speeds (Mach 1+).

**TODO:** Define the atmospheric filter model. Recommendation: frequency-dependent LPF with cutoff determined by distance and atmospheric density.

#### Planet Surface Scale — High Spatial Audio with Environmental Complexity

On the planet surface, the audio environment is complex:
- Wind direction and velocity affect all sound propagation.
- Terrain features (mountains, valleys, forests) cause occlusion and reflection.
- Weather (rain, storms) creates a broadband noise floor that masks distant sounds.
- Wildlife and ambient sounds create a dynamic soundscape.

**Implementation:**
- Full HRTF 3D panning for all sources.
- **Wind masking:** Apply a wind-noise layer (procedural filtered noise) that raises the noise floor, reducing audibility of distant sources.
- **Terrain occlusion:** Ray-cast from source to listener through terrain mesh. If blocked, apply occlusion attenuation (10–30 dB depending on terrain type).
- **Weather masking:** Rain, wind, and storm audio raise the masking threshold. Use a simple model: audible if `SPL(source) > SPL(wind/rain) + masking_margin`.
- **Ground effect:** Low frequencies travel further along the ground (waveguide effect). Apply a distance-dependent EQ boost to low frequencies (<200 Hz) for ground-level propagation.

**TODO:** Define the exact terrain occlusion model (ray-cast per source? Spatial partition? Precomputed occlusion data?).

#### City Scale — Critical Spatial Audio

City scale is where traditional game audio shines. The player is among dozens to hundreds of sound sources at close range.

**Implementation:**
- **Full HRTF 3D panning** for all significant sources (up to ~20 simultaneous).
- **Building occlusion:** Buildings block sound. Implement a city-scale occlusion system using a simplified 3D model of buildings as occluders.
- **Urban reflections:** Sound bounces off building walls, creating a distinct urban reverb character (short decay, strong early reflections). Use a custom reverb model (not just convolution) that simulates canyon-like reflections.
- **Street canyon effect:** Sounds travel further down long streets (waveguide effect) but are blocked at intersections (diffraction loss).
- **Source prioritization:** Only ~10–20 sources audible at any time (mixing priority based on proximity, volume, and importance).

**TODO:** Define the building occlusion model and urban reverb parameters.

#### Interior Scale — Reverberant Spatial Audio

Inside buildings, room acoustics dominate. The player hears echoes, reverberation, and material-dependent sound coloration.

**Implementation:**
- **Room Impulse Response (RIR):** Each room type has a characteristic RIR (computed from room dimensions, volume, and material absorption coefficients). Use `ConvolverNode` to apply the RIR.
- **Sabine's formula** for RT60:
  ```
  RT60 = 0.161 × V / A
  where V = room volume (m³), A = total absorption (m² Sabine)
  A = Σ (surface_area_i × absorption_coefficient_i)
  ```
- **Material absorption coefficients** (Sabins per m²):
  - Concrete wall: 0.02–0.05 (reverb-heavy)
  - Glass window: 0.01–0.03 (reverb-heavy)
  - Wood panel: 0.1–0.2 (moderate)
  - Carpet: 0.1–0.3 (absorptive)
  - Curtains: 0.3–0.5 (absorptive)
  - Occupants (people): 0.4–0.7 (highly absorptive)
- **Near-field panning:** For sources within 1 meter, use near-field panning model (Web Audio's `PannerNode` handles this natively).
- **Distance-dependent filtering:** High frequencies attenuate faster over distance (even indoors). Apply a distance-based LPF.

**TODO:** Define the exact RIR computation approach (real-time formula-based vs. pre-computed lookup table).

#### Room Scale (Sub-room) — Precision Spatial Audio

At the room scale, every sound is intimate: breathing, keyboard clicks, page turning, cup clinks, whispers. This is where HRTF quality matters most.

**Implementation:**
- **Highest-quality HRTF:** Use a detailed HRTF dataset (e.g., KEMAR HRTF with 1000+ measurement points) for the most accurate 3D positioning.
- **Near-field corrections:** Standard HRTF breaks down below 30 cm (head-related transfer functions change dramatically at close range). Apply near-field corrections for sources within 30 cm.
- **Breathing-level dynamics:** The dynamic range at this scale is enormous — a whisper at 20 cm (~20 dB SPL) vs. a knock at 20 cm (~60 dB SPL) is a 40 dB range. Ensure the audio system preserves this range.
- **Subtle panning:** Small head movements should cause noticeable panning shifts. Implement head-tracking if available (gyroscope, webcam).

**TODO:** Define the HRTF dataset to use and the near-field correction algorithm.

### 1.4 Distance Attenuation Model

A unified distance attenuation model that works at all scales:

```
SPL(r) = SPL_ref - 20·log₁₀(r/r_ref) - α(f)·(r - r_ref) - occlusion_loss
```

Where:
- `SPL(r)` = sound pressure level at distance r (dB SPL)
- `SPL_ref` = reference sound pressure level at reference distance r_ref (typically 1 meter)
- `r` = distance from source to listener (meters)
- `r_ref` = reference distance (1 m by default)
- `α(f)` = frequency-dependent atmospheric absorption coefficient (dB/m)
- `occlusion_loss` = attenuation due to obstacles between source and listener (dB)

**Atmospheric absorption coefficient α(f)** (air at 20°C, 50% humidity, 1 atm):

| Frequency | α (dB/km) |
|-----------|-----------|
| 100 Hz | ~0.002 |
| 500 Hz | ~0.01 |
| 1 kHz | ~0.03 |
| 2 kHz | ~0.08 |
| 4 kHz | ~0.25 |
| 8 kHz | ~1.0 |
| 16 kHz | ~6.0 |

At 5 km distance:
- 100 Hz: 0.002 × 5000 = 0.01 dB (negligible)
- 1 kHz: 0.03 × 5000 = 150 dB (completely absorbed — inaudible)
- 16 kHz: 6.0 × 5000 = 30,000 dB (completely absorbed)

**Result:** At 5 km through atmosphere, only sub-bass frequencies (<200 Hz) remain audible. This is why distant thunder sounds like a low rumble — high frequencies are absorbed long before the sound reaches you.

**TODO:** Validate the exact α values for different atmospheric conditions (pressure, temperature, humidity). Planet atmospheres may differ from Earth.

### 1.5 Doppler Effect and Warp Audio

The Doppler shift formula:

```
f_observed = f_source × (c + v_observer) / (c + v_source)
```

Where:
- `c` = speed of sound (~343 m/s at sea level, 20°C on Earth)
- `v_observer` = velocity of listener toward source (positive = approaching)
- `v_source` = velocity of source toward listener (positive = approaching)

**At game speeds:**
- Walking (~1.4 m/s): Negligible Doppler shift (<0.4%).
- Vehicle speed (~30 m/s / 108 km/h): ~9% shift.
- Planet approach (~300 m/s / Mach 0.87): ~14% shift (significant).
- Warp speed (~2.28 × 10^12 m/s, warp factor 1): Infinite shift — physically meaningless.

**Warp audio strategy:**

At warp speed, the physical Doppler formula breaks down. Instead, use a **procedural warp audio effect**:

1. **Warp-up sequence (acceleration phase):**
   - A rising tone sweeps from low (~100 Hz) to high (~8 kHz) over 2–3 seconds.
   - Volume increases during acceleration.
   - A deep rumble (sub-bass) increases as acceleration builds.
   - Sirens and alarms are momentarily ducked.

2. **Warp cruise (constant velocity):**
   - A constant "whoosh" or "hum" replaces engine noise.
   - The sound is a **broadband filtered noise** with a sweeping band-pass filter (the filter frequency increases with warp factor).
   - A deep sub-bass rumble persists (vibration of the ship structure).
   - Comms audio is still present but may have a slight "warp filter" (bandpass 300–3400 Hz to simulate radio transmission through plasma sheath).

3. **Warp-down sequence (deceleration):**
   - The opposite of warp-up: frequency sweeps down from high to low.
   - Volume decreases.
   - Engine noise fades back in.

4. **Warp factor scaling:**
   - Warp 1: Low rumble + gentle whoosh.
   - Warp 5: Stronger rumble, higher whoosh frequency.
   - Warp 10 (max): Intense rumble, sweeping whoosh, visible cockpit vibration (camera shake).

**TODO:** Define the exact warp audio parameters per warp factor (frequency range, volume, rumble level).

### 1.6 Device-Specific Audio

| Device Type | Characteristics | Implementation |
|------------|-----------------|----------------|
| **Stereo headphones** | Best for binaural 3D audio, near-field precision, HRTF | Full HRTF panning, all effects enabled |
| **Stereo speakers** | No natural cross-ear signaling; can cause listening fatigue with aggressive HRTF | Use crossfeed filter to simulate natural ear-to-ear sound paths; reduce HRTF intensity |
| **Mono devices** (phone speaker) | No spatial information; all audio must be mono-compatible | Disable spatial audio; mono mix of all channels |
| **Surround sound** (5.1 / 7.1) | Multi-channel spatial audio, immersive | Use full surround panning for city/surface audio; downmix for stereo devices |
| **Haptic device** (controller) | Low-frequency vibration; tactile feedback | Map engine rumble, explosions, earthquakes to haptic output |
| **Bone conduction** | Bypasses eardrum; limited bass response | Boost low frequencies; reduce high-frequency effects |
| **Bluetooth earbuds** | Latency (50–200 ms); codec limitations (SBC, AAC, aptX) | Audio buffer compensation; reduce reverb/convolution to minimize latency |

**TODO:** Implement device detection (navigator.mediaDevices.getUserMedia? AudioContext.state?) and automatically adjust the audio profile.

---

## 2. Procedural Audio Generation

### 2.1 Overview

The game world is procedurally generated — every planet, city, and room is unique. Audio should reflect this uniqueness. A frozen ice world should sound dramatically different from a volcanic super-earth. A trade hub should sound different from a mining colony. A luxury apartment should sound different from a barracks.

**The challenge:** Generate audio that is procedurally varied while remaining **recognizable** (a gas giant still sounds like a gas giant), **performant** (procedural audio must not starve the CPU), and **memorable** (the player should be able to identify a world by its soundscape).

### 2.2 Procedural Audio Generation Approaches

#### A. Sample-Based Procedural Audio

Use pre-recorded audio samples (WAV/OGG files) as building blocks, then procedurally modulate parameters like volume, pitch, filter cutoff, pan, and effects.

**How it works:**
1. Pre-record a library of sample clips (500–2000 samples): wind gusts, crowd murmurs, engine hums, footsteps on various surfaces, door creaks, rain, thunder, machinery, etc.
2. At runtime, select samples based on procedural parameters (planet type → select wind samples; city population → select crowd density).
3. Modulate parameters procedurally:
   - Volume: `base_volume × (1 + random_variance × turbulence)`
   - Pitch: `base_pitch × (1 + random_variance × wind_variation)`
   - Filter: LPF cutoff based on atmospheric density.
   - Pan: Randomized within a directional cone.
   - Effects: Reverb based on environment type.

**CPU cost per active sample:**
- Playback (Web Audio `AudioBufferSourceNode`): 0.05–0.2% per source.
- Modulation (gain, filter, panner): 0.01–0.1% per source.
- **Total per source: 0.06–0.3%**

**Memory cost:**
- 1000 samples × average 1 MB (OGG compressed) = ~1 GB.
- With aggressive compression (OGG 64 kbps): ~250 MB.
- **TODO:** Determine the exact sample library size and compression strategy.

**Variety:** Medium. Samples are from a fixed pool, so patterns may repeat. Modulation adds variation but is bounded by the sample library.

**Consistency:** High. Pre-recorded samples guarantee a consistent "character" (a gas giant's wind always has the same basic tone, just modulated).

**Implementation complexity:** Low–Medium. Requires sample selection logic and parameter modulation logic.

#### B. Synthesized Procedural Audio

Generate audio from scratch in real-time using oscillators, noise generators, filters, and effects. No samples are needed — everything is mathematically generated.

**How it works:**
1. **Oscillators** generate tonal content (sine, square, sawtooth, triangle waves).
2. **Noise generators** generate broadband noise (white, pink, brown, filtered).
3. **Filters** shape the spectral content (LPF, HPF, BPF, notch).
4. **Effects** add spatial and temporal characteristics (reverb, delay, chorus).
5. **Modulation** (LFOs, random generators) adds variation over time.

**Examples:**
- **Engine sound:** Sawtooth oscillator (fundamental frequency = RPM) + noise generator (combustion texture) + bandpass filter (engine casing resonance) + lowpass filter (exhaust muffling).
- **Wind:** Pink noise → bandpass filter (center frequency = wind speed) → amplitude modulation (gusts = slow random volume variation).
- **Thunder:** Brown noise burst → lowpass filter (100 Hz) → convolver (impulse response of storm clouds).
- **Space hum:** Sine oscillator at 60 Hz (mains hum) + sine at 120 Hz (harmonic) + very quiet filtered noise (cosmic background).

**CPU cost per synthesized source:**

| Component | CPU Cost |
|-----------|----------|
| Oscillator (sine) | 0.02–0.1% |
| Oscillator (sawtooth, square, triangle) | 0.05–0.2% |
| Noise generator | 0.01–0.05% |
| BiquadFilterNode (2nd order) | 0.01–0.05% |
| ConvolverNode (reverb) | 1.0–2.5% |
| Custom AudioWorklet (complex algorithm) | 0.5–5.0% |
| **Total per source (simple):** | **0.1–0.5%** |
| **Total per source (complex):** | **2–8%** |

**Memory cost:**
- Negligible for audio buffers (no samples needed).
- Code: AudioWorklet modules ≈ 0.5–2 MB.
- **Total: 1–5 MB** (entirely in code).

**Variety:** Very high. No fixed sample pool — every parameter combination produces unique audio.

**Consistency:** Low. Procedural synthesis can sound generic or "synthetic." Without careful tuning, a synthesized engine may not sound like an engine. A synthesized wind may sound like static.

**Implementation complexity:** High. Requires deep knowledge of audio synthesis, DSP, and psychoacoustics. Getting realistic engine sounds from pure synthesis is notoriously difficult.

#### C. Hybrid Approach (Recommended)

Combine sample-based and synthesized procedural audio:
- **Use samples for character-defining sounds** that need to sound specific: engines (each engine type has a distinct sonic signature), sirens, UI sounds, comms, character voices.
- **Use synthesis for ambient, background, and environmental sounds** where variation is desirable and exact character doesn't matter: wind, rain, cosmic hum, crowd murmur, distant machinery.
- **Use samples as the seed for synthesis:** Record a sample, then use it as the noise source or excitation signal for a synthesis chain. This gives the best of both worlds — the sample provides character, the synthesis provides variation.

**Architecture:**

```
┌───────────────────────────────────────────────────────────────┐
│                    Hybrid Procedural Audio Engine               │
│                                                               │
│  Sample Bank (500–2000 samples)                                │
│  ├─ Engine sounds (5 types × 10 variants = 50 samples)        │
│  ├─ Environment sounds (wind, rain, thunder, wildlife = 200)  │
│  ├─ UI sounds (clicks, alerts, chimes = 100)                   │
│  ├─ Comms sounds (chirps, beeps, static = 50)                  │
│  ├─ Footsteps (surfaces × speeds = 100)                        │
│  ├─ Door/handling sounds (100)                                 │
│  ├─ City ambient (traffic, construction, people = 300)        │
│  └─ Room ambient (clocks, HVAC, creaks = 100)                  │
│                                                               │
│  ┌─────────────────┐    ┌──────────────────┐                 │
│  │ Sample Playback │    │  Synthesis Chain │                 │
│  │ (Web Audio)     │    │  (AudioWorklet)  │                 │
│  │ ├─ Engine       │    │  ├─ Oscillators  │                 │
│  │ ├─ Siren        │    │  ├─ Noise Gen    │                 │
│  │ ├─ Voice/Comms  │    │  ├─ Filters      │                 │
│  │ ├─ Footsteps    │    │  ├─ Modulation   │                 │
│  │ ├─ UI           │    │  └─ Effects      │                 │
│  │ └─ ...          │    │                  │                 │
│  └─────────────────┘    └──────────────────┘                 │
│                                                               │
│  Procedural Modulation Layer                                   │
│  ├─ Sample selection (planet type, city population, etc.)     │
│  ├─ Parameter modulation (pitch, volume, filter, pan)         │
│  ├─ Temporal variation (random events, periodic events)       │
│  └─ Cross-source mixing (volume balancing, ducking)           │
│                                                               │
│  ┌──────────────────────────┐                                 │
│  │  Seeded Random Generator  │                                 │
│  │  (same seed → same audio)  │                                 │
│  └──────────────────────────┘                                 │
└───────────────────────────────────────────────────────────────┘
```

**CPU cost (hybrid, typical scenario):**

| Source | Type | CPU |
|--------|------|-----|
| Ship engine (sample + mod) | Sample-based | 0.1–0.3% |
| City traffic (3 sample layers) | Sample-based | 0.3–0.9% |
| Wind (synthesis) | Synthesized | 0.2–0.5% |
| Crowd murmur (3 sample layers) | Sample-based | 0.3–0.9% |
| Rain (synthesis) | Synthesized | 0.3–0.8% |
| Reverb (convolver, 1 room) | Convolution | 1.0–2.5% |
| **Total (typical city scene, 15 sources)** | | **~2–6%** |

**TODO:** Benchmark the hybrid engine on target hardware (Chrome desktop, Firefox desktop, mobile Safari). Target: under 10% CPU for the busiest audio scenarios.

**Memory cost (hybrid):**

| Component | Size |
|-----------|------|
| Sample bank (OGG 64 kbps) | 250–500 MB |
| Sample bank (OGG 128 kbps) | 500–1000 MB |
| AudioWorklet modules | 0.5–2 MB |
| Runtime active buffers | 5–30 MB |
| **Total (compressed, streamed)** | **250–500 MB** |
| **TODO:** Determine the target compression level (quality vs. size). |

### 2.3 Procedural Audio per Game Element

#### Planet Audio (atmospheric and environmental)

**Input parameters:**
- Atmospheric composition (N₂, O₂, CO₂, He, CH₄, H₂) → determines wind tone and absorption.
- Atmospheric density (surface pressure) → determines how much sound propagates.
- Temperature → affects speed of sound and absorption.
- Weather patterns → determines wind speed, rain probability, storm frequency.
- Surface composition (rock, ice, water, lava) → determines footsteps, weather sounds.

**Procedural mapping:**

| Parameter | Audio Effect |
|-----------|-------------|
| High CO₂ atmosphere | Low-pass filter (thick air absorbs high frequencies) |
| High He atmosphere | Higher speed of sound → higher Doppler shift |
| Dense atmosphere | Stronger atmospheric absorption; shorter audibility range |
| Thin atmosphere | Less absorption; sound carries further but quieter |
| High wind speed | Higher amplitude wind noise; more frequent gusts |
| Rain present | Procedural rain layer (filtered noise with random bursts) |
| Storm present | Thunder (brown noise bursts), intense wind, lightning (sharp crack) |
| Lava surface | Low rumble, occasional pop, intense heat shimmer audio |
| Frozen surface | Crunch sounds (footsteps), thin wind (less air), hollow echoes |
| Ocean world | Wave sounds (periodic bursts), hydrophone ambience, rainfall on water |

**TODO:** Define the exact parameter-to-audio mapping for each planet type.

#### City Audio (urban soundscape)

**Input parameters:**
- Population density → crowd noise level.
- Traffic density → engine/vehicle noise level.
- Industrial activity → machinery noise level.
- Cultural level → music genre, frequency.
- Time of day → day/night cycle (day = active, night = quiet).
- District type (residential, commercial, industrial, agricultural) → dominant sounds.

**Procedural mapping:**

| Parameter | Audio Effect |
|-----------|-------------|
| High population (>1M) | Dense crowd murmur (60 dB); frequent voices, overlapping conversations |
| Medium population (100K–1M) | Moderate crowd (45 dB); occasional voices, some activity |
| Low population (<100K) | Sparse crowd (30 dB); isolated voices, quiet streets |
| High traffic | Continuous engine hum; periodic vehicle passes; horn blasts |
| Medium traffic | Intermittent engines; occasional vehicle passes |
| Low traffic | Quiet; occasional vehicle pass |
| Industrial district | Constant machinery hum; periodic clanking, alarms |
| Residential district | Soft voices; children playing; occasional music |
| Commercial district | Bustling; chatter; shop music; advertising |
| Agricultural district | Quiet; wind through crops; animal sounds |
| Night time | 20 dB reduction; fewer vehicles; distant voices |
| Day time | Full volume; maximum activity |

**TODO:** Define the exact volume levels and event frequencies for each city parameter.

#### Room Audio (interior acoustics)

**Input parameters:**
- Room dimensions (length, width, height) → volume, reverb time.
- Materials (wall, floor, ceiling types) → absorption coefficients.
- Occupancy (number of people) → additional absorption.
- Room purpose (office, bedroom, lab, mess hall) → characteristic sounds.
- Equipment (machines, electronics) → hum and buzz.

**Procedural mapping:**

| Parameter | Audio Effect |
|-----------|-------------|
| Large room (>200 m³) | Long reverb (1.5–3.0 s RT60); distinct echoes |
| Medium room (50–200 m³) | Medium reverb (0.5–1.5 s RT60) |
| Small room (<50 m³) | Short reverb (0.2–0.5 s RT60) |
| Hard surfaces (concrete, glass) | Long reverb; bright reflection |
| Soft surfaces (carpet, curtains) | Short reverb; warm, muted |
| Occupied (2+ people) | Footsteps, breathing, occasional voice |
| Empty | Near silence; occasional creak/floor settle |
| Lab equipment | Low-frequency hum (50/60 Hz) + high-frequency whine |
| Mess hall | Table clatter, cutlery, distant chatter |

**Reverb calculation (Sabine formula):**
```
RT60 = 0.161 × V / A
A = Σ(S_i × α_i) + 4 × m × V
where:
  V = room volume (m³)
  S_i = area of surface i (m²)
  α_i = absorption coefficient of surface i
  m = air absorption coefficient (≈0.04 at 1 kHz, 20°C, 50% RH)
```

**TODO:** Implement the RIR generator. Start with Sabine RT60 approximation; upgrade to a full image-source model for higher-quality reverb.

#### Spaceship Engine Audio

**Input parameters:**
- Engine type (ion, chemical, fusion, antimatter, sail) → base sound profile.
- Throttle level (0–100%) → volume and spectral content.
- Speed (RPM, thrust) → pitch and frequency content.
- Damage state (0–100% damage) → rattles, pops, irregularities.
- Fuel type (hydrogen, helium, plasma, antimatter) → combustion character.
- Age/wear → increasing rattles and inefficiency sounds.

**Procedural mapping:**

| Engine Type | Characteristic Sound |
|------------|---------------------|
| Ion drive | High-frequency whine (3–8 kHz) + low hum (100 Hz) |
| Chemical rocket | Loud roar (broadband noise) + rumble (20–200 Hz) |
| Fusion drive | Deep rumble (50–200 Hz) + high whine (2–5 kHz) |
| Antimatter | Clean hum (no combustion) + particle cascade (hiss) |
| Solar sail | Near silence + gentle flutter (sail vibration) |
| Fission drive | Low rumble (50–100 Hz) + radiation hiss (high-frequency) |

**TODO:** Define the exact synthesis parameters for each engine type.

#### Procedural Music

**Input parameters:**
- Location type (space, city, planet surface, interior) → musical genre and mood.
- Game state (exploration, combat, peaceful, danger) → tempo, key, instrumentation.
- Player activity (flying, building, talking, idle) → intensity.
- Time of day (day, night, dawn, dusk) → mood.

**Implementation:** Use a **layered stochastic composition** approach:
1. **Pre-composed sections:** Each location type has a set of pre-composed musical sections (30–60 seconds each).
2. **Stochastic layering:** Sections are combined by layers (pad, bass, melody, rhythm). Layers are added/removed based on context.
3. **Procedural variation:** Each time through a section, slight variations are introduced (melody ornamentation, rhythmic variation, harmonic substitution).
4. **Dynamic mixing:** Layers are crossfaded based on game state (combat → increase rhythm layer; exploration → fade in pad layer).

**TODO:** Decide whether to use fully procedural music (algorithmically generated in real-time) or pre-composed with procedural layering. Recommendation: pre-composed sections with procedural layering — guarantees quality while providing variation.

### 2.4 Procedural Audio Comparison Summary

| Approach | CPU | Memory | Variety | Consistency | Implementation |
|----------|-----|--------|---------|-------------|----------------|
| Sample-based procedural | 0.06–0.3% per source | 250–500 MB (samples) | Medium | High | Low–Medium |
| Synthesized procedural | 0.1–8% per source | 1–5 MB | Very High | Low | High |
| **Hybrid (recommended)** | **2–6% typical scene** | **250–500 MB** | **High** | **High** | **Medium–High** |

---

## 3. Space Silence Problem

### 3.1 The Problem

Space is silent. Sound requires a medium (air, water, solid material) to propagate, and space is a near-vacuum — far too thin to carry audible sound waves. A game set in space faces a fundamental design tension: the player expects audio feedback, but realistic space audio is nearly silent.

### 3.2 The Physics of Sound in Space

| Scenario | Sound Propagates? | Why |
|----------|------------------|-----|
| Between two ships in open space | **No** | Vacuum between ships — no medium |
| Between an astronaut and a ship (outside both) | **No** | Vacuum — no medium |
| Inside a pressurized ship | **Yes** | Ship is filled with air |
| Inside a spacesuit | **Yes** | Suit is pressurized with air |
| Through the hull of a ship | **Sort of** | Vibrations travel through the metal hull (structure-borne sound) |
| Comms (radio waves) | **Yes** (but not as sound) | Radio waves travel through vacuum — audio is transmitted electronically |
| Distant supernova | **No** (acoustically) | Any acoustic wave would dissipate long before reaching the observer |
| Meteor striking a ship hull | **Yes** (inside the ship) | Impact vibrates the hull → hull vibrates the air inside |

### 3.3 In-Universe Audio Rules

These rules define what the player can and cannot hear in various situations:

| Situation | Audible | Not Audible |
|-----------|---------|-------------|
| Inside your ship | Engine noise, controls, comms, interior sounds | Anything outside the ship (explosions, other ships, cosmic phenomena) |
| Outside the ship (EVA suit) | Comms through helmet, suit systems hum, breathing, impact vibrations through suit | Anything outside the suit (explosions, other ships, cosmic phenomena) |
| On a planet surface | Everything within atmospheric propagation range | Things outside the atmosphere (ships overhead are silent unless they emit comms) |
| In orbit above an atmosphere | Ship sounds, comms | Atmospheric sounds (below the atmosphere — you're in vacuum) |
| During atmospheric entry | Intense wind roar (throughship), turbulence, comms | External explosion sounds (outside the atmosphere) |

### 3.4 Audio Design Approaches

#### Approach A: Minimal Space Audio (Recommended — Most Realistic)

In space, only two audio channels play:
1. **Internal ship audio** (engine hum, controls, suit systems hum) — always active.
2. **Comms audio** (other ships, stations, AI) — active only when communicating.

Everything else is silent. The silence is a **deliberate design feature**: it signals "you are in space" and creates dramatic tension and awe when the player finally enters an atmosphere.

**When you land on a planet, the gradual buildup of atmospheric sound should be a moment of sensory richness** — from near-silence to a full soundscape. This transition is one of the most powerful audio moments in the game.

**Pros:**
- Most realistic.
- The silence is a powerful narrative device — it reinforces the isolation, danger, and wonder of space.
- Minimal CPU and memory overhead.
- Every atmospheric entry/exit is a meaningful audio event.
- Transitions from space silence to planetary noise create dramatic emotional impact.

**Cons:**
- Players accustomed to traditional space games may find it "boring" at first.
- Requires excellent comms audio quality to fill the void meaningfully.
- The "cosmic hum" (often present in space games) is deliberately omitted — replaced by true silence.

**CPU cost:**
| Source | CPU |
|--------|-----|
| Engine hum (sample, looping) | 0.1–0.3% |
| Comms (sample, triggered) | 0.05–0.2% (when active) |
| Suit systems (sample, looping) | 0.05–0.15% |
| Breathing (sample, triggered) | 0.05–0.1% (when active) |
| **Total in space** | **0.2–0.75%** (no comms) / **0.35–1.05%** (with comms) |

**Memory cost:**
- Engine hum loop (30s OGG @ 64 kbps): ~250 KB.
- Comms samples (50 clips × 50 KB): ~2.5 MB.
- Suit system sounds (10 clips × 50 KB): ~500 KB.
- Breathing samples (5 clips × 20 KB): ~100 KB.
- **Total:** ~3.3 MB.

#### Approach B: Hybrid Space Audio (Compromise — Most Engaging)

In space, add an artificial "ambient hum" that is diegetically justified — it is **not** space ambient sound, but rather the sound of the ship's internal systems:
- Life support hum (60 Hz mains hum + filter ripple).
- Sensor array hum (high-frequency electronics whine).
- Field generator hum (low-frequency electromagnetic vibration).
- Navigation computer hum (subtle electronic ticking).

This hum is **always present** and serves as:
- A constant audio presence (preventing total silence from feeling empty).
- A mood indicator (the hum changes character when danger is detected).
- A diegetic justification for constant audio.

**Pros:**
- More engaging than pure silence while still being diegetically justified.
- The hum can change based on game state (danger → hum becomes harsher, higher-pitched).
- Still relatively minimal compared to planetary audio.
- Players accept the hum as "ship ambience" rather than "fake space noise."

**Cons:**
- Less "pure" silence — some players may notice that space isn't completely silent.
- Still minimal; the main audio excitement still comes from atmosphere entry and planet audio.

**CPU cost:**
| Source | CPU |
|--------|-----|
| Engine hum | 0.1–0.3% |
| Ambient system hum (2–3 oscillators) | 0.1–0.3% |
| Comms (triggered) | 0.05–0.2% |
| Suit systems | 0.05–0.15% |
| **Total in space** | **0.3–0.95%** |

**Memory cost:**
- Same as Approach A + ambient hum synthesis (zero additional sample storage).
- **Total: ~3.3 MB.**

#### Approach C: No Space Audio (Not Recommended)

Completely mute all audio when in space.

**Pros:** Maximum realism.
**Cons:** Impractical. Players need feedback. An entirely silent game is not playable. Even Approach A provides audio (engine hum, comms) — Approach C provides nothing.

**CPU cost:** Zero.
**Memory cost:** Zero.

### 3.5 Atmospheric Entry Audio Transition

As the ship enters a planet's atmosphere, audio must transition from "space silence" to "planetary noise."

**Transition phases:**

| Phase | Altitude | Audio | Duration |
|-------|----------|-------|----------|
| **Space** | >200 km | Engine hum only (Approach A) or engine + ambient hum (Approach B) | Continuous |
| **Exosphere** | 100–200 km | Engine hum + very faint atmospheric whisper (barely audible) | 0–30 seconds |
| **Thermosphere** | 50–100 km | Engine hum + atmospheric roar begins (low-frequency rumble) | 30–90 seconds |
| **Mesosphere** | 10–50 km | Engine hum + atmospheric roar (increasing volume, high-frequency content appears) | 90–180 seconds |
| **Stratosphere** | 10–30 km | Atmospheric roar dominant + engine hum fading + turbulence begins | 30–60 seconds |
| **Troposphere** | 0–10 km | Full planetary soundscape (wind, weather, wildlife, city) + engine hum (inside ship) | 0–30 seconds |

**Crossfade mechanism:**
1. **Atmospheric density detection:** Track the atmospheric density at the ship's current altitude. Use a simple model:
   ```
   density(h) = sea_level_density × exp(-h / scale_height)
   where scale_height ≈ 8.5 km for Earth-like atmospheres
   ```
2. **Blend factor:** Compute a blend factor from 0 (pure space) to 1 (full atmosphere) based on density:
   ```
   blend = clamp(density / threshold, 0, 1)
   where threshold = density at 10 km altitude (90% of sea level)
   ```
3. **Apply crossfade:** As blend increases from 0 to 1:
   - Space audio (engine hum, ambient hum) fades from 0% to 100%.
   - Atmospheric audio (wind roar, turbulence) fades from 0% to 100%.
   - High-frequency atmospheric content fades in gradually (as atmosphere thickens, sound can propagate higher frequencies).
4. **Doppler/turbulence build-up:** As entry progresses, add:
   - Increasing turbulence sounds (vibration, shaking audio).
   - Increasing Doppler shift (wind passing over hull).
   - Increasing structural stress sounds (hull groaning).

**TODO:** Define the exact blend curve (linear? exponential? custom easing per phase). Recommend: piecewise cubic easing with different parameters per phase.

### 3.6 Atmospheric Exit Audio Transition

As the ship leaves the atmosphere:

1. **Atmospheric audio** fades out progressively (wind stops, roar diminishes, turbulence decreases).
2. **Space audio** fades in (engine hum becomes more prominent as atmospheric audio fades).
3. **Distant planetary sounds** fade as the atmosphere thins (you lose the ability to hear things "below").
4. **Transition completes** when fully in space (pure engine hum / engine + ambient hum).

**Transition duration:** ~60–120 seconds (faster than entry because ships usually ascend at high speed).

**TODO:** Define the exact exit transition parameters.

### 3.7 Spacesuit Audio

When the player is in a spacesuit (EVA — Extravehicular Activity):

| Audio Source | Description | Filter |
|-------------|-------------|--------|
| **Breathing** | Your own breathing through the helmet | None (direct) |
| **Suit systems hum** | Life support, suit electronics, comms unit | None (direct) |
| **Comms audio** | Voice from other ships, stations, AI | Bandpass 300–3400 Hz (radio filter) + slight compression |
| **Impacts** (meteor, debris) | Structure-borne vibration through suit | Low-pass 500 Hz (suit structure blocks high frequencies) |
| **External sounds** | **None.** Space is silent. | **Silence.** |
| **Footsteps** (on surface) | Boot contact with surface | Muffled by suit boots |

**TODO:** Define the exact radio filter parameters. Recommendation: 300–3400 Hz bandpass (standard telephone/radio bandwidth) + 3 dB/octave rolloff + slight compression for clarity.

---

## 4. Audio Transitions Between Scales

### 4.1 The Problem

When the player transitions between scales (Galaxy → Solar System → Planet → City → Interior → Room), the audio system must transition smoothly and coherently. The transitions must:
- Avoid jarring audio cuts (sudden silence or volume spike).
- Maintain diegetic consistency (the same engine sound should persist across scales but sound different at each).
- Handle audio sources that exist at multiple scales simultaneously.
- Preserve spatial coherence (if a city is below the player, it should "move from distant to nearby" as the player zooms in).
- Respect the player's emotional experience (a dramatic zoom-in to a city should feel cinematic, not abrupt).

### 4.2 Crossfading Strategy

#### Approach A: Predefined Crossfades (Recommended for v1)

Each scale transition has a predefined audio crossfade configuration.

**Crossfade table:**

| Transition | Duration | Crossfade Shape | Audio Behavior |
|-----------|----------|-----------------|----------------|
| Galaxy → Solar System | 1.5 s | Cubic ease-in-out | Galaxy ambient fades out, solar system audio fades in |
| Solar System → Planet | 2.0 s | Custom (slow fade in) | Solar system audio fades out, atmospheric entry audio fades in (plus turbulence) |
| Planet → City | 1.0 s | Cubic ease-in-out | Planet ambient fades out, city audio fades in |
| City → Interior | 0.5 s | Linear | City audio fades out, room audio fades in |
| Interior → Room | 0.3 s | Linear | Room audio fades in (minimal fade needed — sounds are similar) |

**Crossfade shape rationale:**
- **Cubic ease-in-out** (duration 1–2s): Used for large scale changes where the transition should feel cinematic and gradual.
- **Linear** (duration 0.3–0.5s): Used for small scale changes where an abrupt transition feels natural (e.g., opening a door between interior and room).
- **Custom (slow fade in):** Used for atmospheric entry, where the gradual buildup of sound is a feature (from silence to full planetary soundscape).

**Implementation:**
1. Each scale has an associated audio "bed" (a group of audio sources that define the ambient sound at that scale).
2. When transitioning from scale A to scale B:
   - Start fading out all sources in bed A (using a `GainNode` with a ramping volume over the crossfade duration).
   - Start fading in all sources in bed B (using a `GainNode` with a ramping volume over the crossfade duration).
3. **Engine audio persists** across all scales (it is not in any bed — it is a separate track that is always present, with scale-aware filtering).

**CPU cost:** Each transition involves ~10–20 `GainNode` ramps. Each ramp ≈ 0.01% CPU. Total: **~0.1–0.2% CPU per transition.**

**Memory cost:** Negligible (just gain parameters).

#### Approach B: Dynamic Crossfades (Future Enhancement)

Audio crossfades based on the player's distance from the target rather than a fixed transition.

**How it works:**
- As the player approaches a planet from space, the planet's audio gradually increases (based on angular size in the viewport).
- As the player enters a building from outside, the room audio gradually increases (based on proximity to the door).
- This treats scale transitions as a special case of proximity-based audio blending.

**Pros:** More natural transitions; no hard "scale boundaries"; the player can control the transition by controlling their movement.
**Cons:** More complex to implement; requires a continuous distance-to-source model across all scales.

**CPU cost:** Additional proximity calculations for all audio sources ≈ +0.5–2% CPU.

#### Approach C: No Crossfades (Not Recommended)

Audio transitions are instant — when the scale changes, the old audio stops and the new audio starts.

**Pros:** Simplest implementation.
**Cons:** Jarring; breaks immersion; the player will notice every transition as a "cut."

### 4.3 Multi-Scale Audio Sources

Some audio sources are relevant at multiple scales. These sources must maintain continuity across scale transitions:

| Source | Present At | Behavior Across Scales |
|--------|-----------|----------------------|
| Ship engine | Solar System → Room | Continuous; volume, filter, and reverb change per scale |
| Comms audio | Solar System → Interior | Continuous; radio filter may change per scale |
| Player footsteps | City → Room | Continuous; surface type determines sound |
| UI sounds | All scales | Continuous; same sample, different reverb per scale |
| Music | All scales | Continuous; layering changes per scale |
| Ambient hum | All scales | Continuous; tone changes per scale |

**Implementation:** Each multi-scale source has a **scale-aware profile** — a set of parameters that change based on the current scale:

| Scale | Engine Volume | Engine Filter | Engine Reverb |
|-------|--------------|---------------|---------------|
| Solar System | 50% | Full spectrum | No reverb (space) |
| Planet Approach | 70% | Full spectrum | No reverb |
| Planet Surface | 80% | Full spectrum | Small room reverb |
| City | 100% | Low-pass 2 kHz (urban masking) | Small room reverb |
| Interior | 120% (inside ship) | Low-pass 4 kHz | Medium room reverb |
| Room | 120% (inside ship) | Full spectrum | Small room reverb |

**TODO:** Create a complete scale-aware profile for every multi-scale source.

### 4.4 Audio That Changes Meaning at Different Scales

Some sounds have different meanings at different scales. The same audio sample can serve multiple purposes depending on context:

| Sound | Galaxy Scale | Planet Scale | City Scale | Room Scale |
|-------|-------------|-------------|-----------|-----------|
| Rumble | Cosmic background (artificial) | Atmospheric thunder | Engine rumble | HVAC rumble |
| Hum | Space background (artificial) | Atmospheric wind hum | Machine hum | Room AC hum |
| Whistle | (not present) | Wind whistle | Steam whistle | Kettle whistle |
| Click | Navigation beep (far) | Beacon click (near) | Footstep click | Keyboard click |
| Crack | Lightning (distant) | Lightning (near) | Gunshot (distant) | Branch crack (near) |

**Implementation:** The same sample is used at multiple scales with different filtering and effects applied based on context. The context (current scale, proximity) determines the processing chain.

### 4.5 Transition Duration Guidelines

| Transition Type | Recommended Duration | Rationale |
|----------------|---------------------|-----------|
| Galaxy → Solar System | 1.5–2.0 s | Large scale change — needs time to register |
| Solar System → Planet | 2.0–3.0 s | Atmospheric entry is a dramatic event — slow crossfade builds tension |
| Planet → City | 1.0–1.5 s | Medium scale change — moderate transition |
| City → Interior | 0.3–0.5 s | Small change (doorway) — quick transition feels natural |
| Interior → Room | 0.2–0.3 s | Very small change — almost instant |
| Warp transition | 0.5–1.0 s (warp sweep sound) | Special: warp audio covers the transition entirely |

**TODO:** Validate these durations with playtesting data. Collect player feedback on whether transitions feel "too fast" or "too slow."

---

## 5. Visual Impairment Accessibility

### 5.1 Overview

The game is highly visual: 7 scales of rendering, complex 3D environments, visual encoding (colors, icons, shapes), HUDs at each scale, and a UI designed for sighted users. Visually impaired players face barriers at every level. This section addresses the following sub-problems:

- Screen reader support for all UI text.
- Audio descriptions for game state.
- Sonification of data (converting visual information to sound).
- Color-blind-safe palettes.
- High-contrast mode for low-vision players.
- Per-scale UI/HUD accessibility.

### 5.2 Screen Reader Support

**Goal:** Every piece of text in the game must be accessible to screen readers (NVDA, JAWS, VoiceOver, TalkBack).

**Scope of accessible text:**
- All menu labels and descriptions (navigation, settings, inventory, comms, etc.).
- All HUD text (health, fuel, shields, velocity, coordinates).
- All planet, city, and room names and descriptions.
- All tool-tip text and contextual hints.
- All notifications and alerts ("Incoming transmission", "Warning: hull breach").
- All quest and objective text.
- All log and chat messages.

**Implementation strategy:**

1. **DOM-based UI elements:** If the UI is rendered in DOM (HTML/CSS), use semantic HTML:
   ```html
   <nav aria-label="Main Menu">
     <button aria-describedby="btn-play-desc">Play</button>
     <span id="btn-play-desc">Begin a new game or load a saved game</span>
   </nav>
   <main role="main" aria-live="polite">
     <p>Orbiting: Kepler-442b | Altitude: 42,000 km | Velocity: 12,000 m/s</p>
   </main>
   ```

2. **Canvas/WebGL-rendered elements:** For game rendering done in Canvas or WebGL, provide a parallel DOM overlay with accessible text:
   - Use `aria-live` regions for dynamic content (HUD updates, notifications).
   - Use `role` attributes to identify interactive elements.
   - Use `aria-label` for elements without visible text.

3. **Dynamic content:** Use `aria-live="polite"` for non-critical updates (planet name, coordinates) and `aria-live="assertive"` for critical updates (warnings, alerts, incoming comms).

**CPU cost:** Negligible. Screen reader text is read by the OS screen reader, not the game itself.

**Memory cost:** Negligible. Just the text strings that already exist in the UI.

**Complexity:** Low–Medium. Requires careful attention during UI development. Accessibility is often an afterthought — it must be built in from the start.

**TODO:** Determine the exact UI rendering technology (DOM-based Canvas/WebGL mix). This affects screen reader implementation significantly.

### 5.3 Audio Descriptions

**Goal:** Provide verbal descriptions of the game state for blind players who cannot see the screen.

**Implementation options:**

| Option | Description | CPU | Memory | Quality |
|--------|-------------|-----|--------|---------|
| TTS (text-to-speech) | Generate speech from text on demand | 5–20% | 50–200 MB | Good (varies by engine) |
| Pre-recorded clips | Play pre-recorded voice lines | 0.05% | 250+ MB (1000 clips × 250 KB avg) | Excellent (human voice) |
| Hybrid | Pre-recorded common states + TTS for dynamic | 2–10% | 100–250 MB | Excellent + Flexible |

**Audio description examples:**

| Game State | Audio Description |
|-----------|------------------|
| Orbiting a gas giant | "You are in orbit around a gas giant. The planet fills your forward view — bands of orange and white clouds visible." |
| Approaching a planet | "A rocky planet is ahead. Your instruments show a thin atmosphere. Altitude: 50,000 km. Velocity: 8,000 m/s." |
| On planet surface | "You are standing on a frozen plain. Snow covers the ground. The sky is overcast. To your north, you see the lights of a colony." |
| Entering a city | "You have entered the city of New Haven. Buildings line the streets. The sound of traffic and people fills the air. Population: 2.4 million." |
| In a room | "You are in a small room. A desk with a terminal sits ahead. A bed is to your left. The window looks out onto the city." |
| Incoming comms | "Incoming transmission from Station Alpha. Priority: routine." |
| Warning | "Warning: hull breach detected in Section 4. Oxygen levels dropping. Emergency bulkheads are closing." |

**Spike-in audio descriptions:**
- The player can press a key to trigger a description of the current view ("Describe current view").
- Useful for players who want to understand the visual details at any moment.

**Passive audio descriptions:**
- The game automatically narrates key state changes:
  - "You have arrived at Proxima Centauri b."
  - "A ship is hailing you."
  - "Warning: asteroid field detected."
- Only narrate significant changes (every 10–30 seconds at most, to avoid overwhelming the player).

**TODO:** Determine the TTS engine. Recommendations:
- **Local (no network required):** Coqui TTS, Coqui XTTS (high quality, requires 2–4 GB RAM, 10–30% CPU).
- **Cloud (requires internet):** Azure TTS, Google Cloud TTS (excellent quality, near-zero local CPU, but latency 200–500 ms).
- **Hybrid:** Pre-recorded for critical states, TTS for dynamic descriptions.

**TODO:** Define the complete list of audio descriptions (every state that needs a description).

### 5.4 Sonification

**Goal:** Convert game data into sound, providing a non-visual way to understand quantitative information.

**Sonification mapping:**

| Data | Audio Parameter | Description |
|------|----------------|-------------|
| Colony satisfaction (0–100%) | Pitch (200–800 Hz) | Higher pitch = higher satisfaction |
| Colony population (0–10M) | Volume (0–100%) | Louder = larger population |
| Economy level (0–100%) | Tempo (60–180 BPM) | Faster = stronger economy |
| Ship distance (0–1000 km) | Pulse rate (0–10 Hz) | Faster pulsing = closer |
| Ship damage (0–100%) | Distortion level | More distortion = more damage |
| Fuel level (0–100%) | Filter cutoff (100–5000 Hz) | Higher cutoff = more fuel |
| Threat level (0–100%) | Pitch + tempo + dissonance | High threat = low pitch + fast tempo + dissonance |
| Time of day | Key/mode (major/minor) | Day = major; Night = minor |
| Weather severity (0–100%) | Noise level | More noise = worse weather |
| Research progress (0–100%) | Melodic ascent (scale degree) | Higher degree = more progress |

**Implementation:**
- A dedicated sonification module that maps data values to audio parameters in real-time.
- Multiple sonification sources can play simultaneously (a "sonic dashboard").
- **Warning:** Too many sonification sources at once creates "sonic overload" — the player cannot distinguish individual sounds. Implement a maximum of 3–5 simultaneous sonification sources.

**CPU cost:** 0.5–2% CPU (depends on the number of active sonification sources).

**Memory cost:** Negligible (just the sonification code, no samples needed).

**Complexity:** Medium. Requires careful design to avoid sonic overload and ensure sonification is helpful rather than distracting.

**TODO:** Define the complete sonification map (every data point that can be sonified).

### 5.5 Color-Blind Mode

**Goal:** Provide color-safe palettes for players with color vision deficiency (CVD).

**CVD types:**
- **Protanopia:** Red-blind (affects 1% of males). Cannot distinguish red from green.
- **Deuteranopia:** Green-blind (affects 5% of males). Cannot distinguish red from green.
- **Tritanopia:** Blue-blind (affects 0.01% of males). Cannot distinguish blue from yellow.
- **Achromatopsia:** Total color blindness (extremely rare). Sees only in grayscale.

**Implementation:**
1. **Color palette overrides:** Replace problematic color pairs:
   - Instead of red (danger) vs. green (safe), use red vs. blue (or red vs. green with different brightness).
   - Instead of blue (water) vs. yellow (sand), use blue vs. cyan (or add a pattern overlay).
2. **Dual encoding:** Never use color as the sole indicator. Always pair with:
   - Shape (triangle = danger, circle = info, square = neutral).
   - Pattern (diagonal lines = danger, horizontal lines = safe).
   - Label (text explicitly states the meaning).
3. **Color-blind simulation:** Allow players to preview the game in their specific CVD mode before committing.

**CVD-safe palette examples:**

| Original Pair | Problem | Safe Replacement |
|--------------|---------|-----------------|
| Red (#FF0000) / Green (#00FF00) | Protanopia/Deuteranopia: both look the same | Red (#E74C3C) / Cyan (#00BCD4) |
| Blue (#0000FF) / Yellow (#FFFF00) | Tritanopia: both look the same | Blue (#2980B9) / Orange (#E67E22) |
| Light gray / White | Achromatopsia: both look the same | Gray (#555555) / White (#FFFFFF) with different brightness |

**CPU cost:** Negligible (just color lookup table changes).

**Memory cost:** Negligible (just additional color definitions).

**Complexity:** Low. Primarily a design/UI task.

### 5.6 High-Contrast Mode

**Goal:** Provide maximum contrast for low-vision players.

**Features:**
- Pure black background (#000000), pure white text (#FFFFFF).
- High-contrast outlines on all interactive elements.
- Optional color inversion (white background, black text).
- Large text (up to 200% scaling).
- Reduced visual effects (no transparent overlays, no subtle gradients).

**CPU cost:** Negligible (rendering changes).

**Memory cost:** Negligible.

**Complexity:** Low.

### 5.7 Per-Scale UI/HUD Accessibility

Each scale has different UI elements that must be accessible:

| Scale | UI Elements | Accessibility Concerns |
|-------|-------------|----------------------|
| Galaxy | Star map, fleet overview, navigation panel | Small icons, dense information, long distances on map |
| Solar System | Planet list, ship list, system map | Long lists, scrolling, zooming on star map |
| Planet | Surface view, atmosphere readout, colony list | 3D rendering, terrain details, atmospheric visualization |
| City | Street-level view, building details, pedestrian flow | Dense urban visuals, small details, crowded UI |
| Interior | Room view, inventory, equipment | Small details, close-up visuals, item grid |
| Room | Intimate view, item interactions | Very small elements, fine detail, subtle UI |

**TODO:** Create a per-scale accessibility checklist (every UI element must be auditable for accessibility).

---

## 6. Motor Impairment Accessibility

### 6.1 Overview

The game requires precise mouse/keyboard input for navigation, building placement, combat, and UI interaction. Players with limited motor control (tremors, paralysis, reduced dexterity, arthritis, cerebral palsy, amputation) may find standard controls unusable.

### 6.2 Keyboard-Only Play

**Goal:** Every game action must be performable using keyboard input alone — no mouse required.

**Implementation:**
1. **Tab/arrow navigation:** Move through UI elements sequentially.
2. **Key bindings:** Every mouse action has a keyboard equivalent:
   | Mouse Action | Keyboard Equivalent |
   |-------------|-------------------|
   | Click | Enter or Space |
   | Right-click | Shift+Enter or context key |
   | Scroll | Page Up/Page Down or +/- |
   | Drag | Shift+click and drag with arrow keys |
   | Hover | Tab to focus element |
3. **Contextual shortcuts:** Common actions have dedicated keys:
   - `I` = Inventory
   - `C` = Comms/Communications
   - `M` = Map
   - `E` = Examine/Interact
   - `Q` = Quick sell/dismiss
   - `T` = Target/Select next
   - `R` = Reload/recenter
   - `Z` = Zoom in/out
4. **Command palette:** A searchable command interface (similar to VS Code's Command Palette or Obsidian's Command Palette):
   - Press `/` to open.
   - Type a command name (or part of it) to search.
   - Press Enter to execute.
   - Examples: "zoom to planet", "open inventory", "scan nearby", "jump to next colony".

**CPU cost:** Negligible (keyboard input handling is cheap).

**Memory cost:** Negligible.

**Complexity:** Medium. Requires comprehensive input mapping and a command palette system.

### 6.3 Gamepad Support

**Goal:** Full gamepad support with configurable layouts.

**Default gamepad mapping:**

| Input | Action |
|-------|--------|
| Left stick | Navigation / Camera movement |
| Right stick | Look around / Scroll |
| D-pad | Quick menu navigation |
| Face button A | Select / Confirm |
| Face button B | Cancel / Back |
| Face button X | Toggle / Switch mode |
| Face button Y | Special / Context action |
| Left trigger (LT) | Zoom out / Slow down |
| Right trigger (RT) | Zoom in / Speed up |
| Left bumper (LB) | Previous target / Previous menu item |
| Right bumper (RB) | Next target / Next menu item |
| View button | Map / Mini-map |
| Menu button | Pause / Main menu |
| Home button | (platform-specific) |
| Stick click (L3) | Center camera / Reset view |
| Stick click (R3) | Interact / Examine |
| HD Rumble | Haptic feedback (explosions, engine, vibrations) |

**Gamepad features:**
- **Stick dead zone adjustment:** Players can increase the dead zone to reduce sensitivity (helpful for tremors).
- **Stick curve adjustment:** Linear, exponential, or custom curve for stick response.
- **Button remapping:** Players can remap any button to any action.
- **Hold vs. toggle modes:** Some actions require holding (e.g., LT for zoom); allow players to switch to toggle mode (tap LT once = zoom in, tap again = zoom out).

**CPU cost:** Negligible (gamepad input polling ≈ 0.01% CPU per gamepad).

**Memory cost:** Negligible.

**Complexity:** Medium. Requires an input abstraction layer that treats mouse, keyboard, and gamepad input uniformly.

### 6.4 Voice Commands

**Goal:** Allow players to control the game using voice commands instead of mouse/keyboard.

**Implementation:**

1. **Voice recognition engine:**
   - **Local:** Coqui VITS / Coqui XTTS (no internet required, 10–30% CPU, 100–500 MB memory).
   - **Cloud:** Google Speech-to-Text / Azure Speech (near-zero local CPU, but requires internet and adds 200–500 ms latency).

2. **Command vocabulary:** Define a set of voice commands:
   | Command | Action |
   |---------|--------|
   | "Zoom in" | Zoom camera in |
   | "Zoom out" | Zoom camera out |
   | "Zoom to planet" | Zoom to nearest planet |
   | "Open inventory" | Open inventory screen |
   | "Open comms" | Open communications panel |
   | "Open map" | Open map |
   | "Select next" | Select next item/target |
   | "Select previous" | Select previous item/target |
   | "Confirm" | Confirm selection |
   | "Cancel" | Cancel / Go back |
   | "Scan ahead" | Scan area ahead |
   | "Hail station" | Hail nearest station |
   | "Jump to next" | Warp to next destination |
   | "Pause game" | Pause / Unpause |
   | "Save game" | Save current state |

3. **Activation modes:**
   - **Always-on with wake word:** Say "Arbora" or "Computer" to activate (like Alexa/Google Assistant). Requires constant listening — higher CPU.
   - **Manual activation:** Press and hold a button to activate voice recognition, speak the command, release. Lower CPU.
   - **Hot-key activation:** Press a dedicated key (e.g., `V`) to activate. Press to activate, speak, release.

**CPU cost:** 10–30% CPU (local speech recognition).
**Memory cost:** 100–500 MB (model size).
**Complexity:** High. Requires careful command design to minimize false positives and handle homophones.

**TODO:** Decide if voice commands are in-scope for v1. Recommendation: **Out of scope for v1.** Plan for v2–v3. The implementation complexity is high, and the feature is better suited for a post-launch update.

### 6.5 Eye Tracking

**Goal:** Allow players to control the game using eye tracking.

**Implementation:**
1. **Gaze-based selection:** Look at an element to select it.
   - Dwell time: Look at an element for 0.5 seconds → select.
   - Visual indicator: A small circle appears and fills as the player continues looking (dwell progress).
2. **Gaze-based navigation:** Look at an element to move the camera in that direction.
   - Small head movements track the gaze; the camera moves smoothly toward the gazed direction.
3. **Pupil-based context:** Pupil dilation as an input signal (optional):
   - If the player's pupils dilate (sign of stress/focus), show additional information or simplify the UI.

**Hardware requirements:**
- Dedicated eye tracker (Tobii, Apple Eye Tracking).
- Webcam-based eye tracking (limited accuracy, requires good lighting).

**CPU cost:** Eye tracking SDK ≈ 5–15% CPU.
**Memory cost:** Eye tracking SDK ≈ 50–200 MB.
**Complexity:** High. Requires specialized hardware and SDK integration.

**TODO:** Eye tracking is out of scope for v1. Plan for v2–v3.

### 6.6 Fine Motor Input — Building Placement

**Goal:** Make precise placement (e.g., placing a building on a grid) accessible to players with tremors, reduced dexterity, or limited fine motor control.

**Solutions:**

1. **Snap-to-grid:** Buildings automatically snap to the nearest valid grid position.
   - Grid size: configurable (small: 1m, medium: 5m, large: 10m).
   - Snap threshold: configurable (within 0.5m of grid point → snap).
2. **Larger hitboxes:** Expand clickable areas around UI elements.
   - Minimum hitbox size: 20×20 pixels (standard is ~10×10).
   - Expand UI buttons and interactive elements to be at least 40×40 pixels.
3. **Assisted aiming (magnetic cursor):**
   - When the cursor is within a radius (configurable: 50px, 100px, 200px) of a valid target, the cursor "snaps" to the target's center.
   - Visual indicator: A subtle glow or highlight appears around the target.
4. **Slow zoom:** Slower camera zoom during placement mode.
   - Zoom speed: 50% slower during placement mode.
   - Zoom sensitivity: Reduced (each scroll wheel click moves the camera less).
5. **Voice confirmation:**
   - After positioning, the player can say "Place here" (if voice commands are enabled).
   - Alternatively, press a single key to confirm placement (instead of clicking).
6. **Mouse smoothing:**
   - Apply smoothing to mouse movement (reduce jitter from tremors).
   - Smoothing factor: configurable (0% = no smoothing, 50% = moderate smoothing, 90% = high smoothing).

**CPU cost:** Negligible (grid snapping, hitbox expansion, and cursor magnetism are cheap).
**Memory cost:** Negligible.
**Complexity:** Low–Medium.

### 6.7 Single-Button Mode

**Goal:** Make the game playable with a single input button (e.g., a switch, sip-and-puff device, or one-handed controller).

**Implementation:**

1. **Dwell-time selection:** Press and hold the button for 0.5 seconds → "click."
2. **Sequential cycling:**
   - Press the button once → cycle through available options (next/previous).
   - Hold the button → execute the currently selected option.
3. **Contextual menus:**
   - Only show 2–3 relevant options at a time to minimize the number of cycles needed.
   - Use a tree-based menu structure: select a category, then select an action.
4. **Automatic selection:**
   - If the player does not interact for a configurable time (e.g., 10 seconds), automatically select the highlighted option.
5. **Quick actions:**
   - Most common actions have a dedicated "quick action" slot that can be activated with a single button press.

**CPU cost:** Negligible.
**Memory cost:** Negligible.
**Complexity:** Medium. Requires a complete rethinking of the interaction model.

**TODO:** Define the complete single-button interaction model (menu structure, dwell times, quick actions).

---

## 7. Cognitive Impairment Accessibility

### 7.1 Overview

The game is complex: 7 scales, 20+ mechanics, dense information displays, abstract game systems, and a large vocabulary of game-specific terms. Players with cognitive impairments (ADHD, dyslexia, autism, intellectual disabilities, TBI, anxiety) may find the game overwhelming, confusing, or inaccessible.

### 7.2 Simplified UI Mode

**Goal:** Provide a simplified UI that reduces visual clutter and information density.

**Features:**
- **Hide non-essential HUD elements:** Remove decorative HUD elements, particle effects, and ambient visual effects.
- **Simplified menus:** Fewer options per screen. Group related options into collapsible sections.
- **Larger icons:** 2× the standard icon size.
- **Cleaner layouts:** Remove decorative borders, gradients, and background effects from menus.
- **Reduced simultaneous notifications:** Only show one notification at a time (not overlapping).
- **Highlight only the active element:** Remove highlights from non-active elements in menus.
- **Step-by-step navigation:** Only show the next step in a sequence (not the full menu tree).

**CPU cost:** Negligible (fewer UI elements = slightly faster rendering, but negligible).
**Memory cost:** Negligible (same data, less visual rendering).
**Complexity:** Medium. Requires a parallel simplified UI layout system.

### 7.3 Reduced Motion Mode

**Goal:** Disable or reduce motion-based visual effects that can cause motion sickness, vestibular disorders, or general discomfort.

**Features:**
- **No camera shake:** Disable all camera shake effects (explosions, impacts, landings).
- **No spinning/rotating effects:** Disable spinning logos, rotating UI elements, animated background effects.
- **No particle effects:** Disable or dramatically reduce particle effects (explosions, sparks, dust).
- **No animated backgrounds:** Disable scrolling starfields, flowing water, swaying grass.
- **Instant transitions:** No camera movement animation (zoom is instant).
- **Reduced animation speed:** If animations are kept, reduce speed by 50–75%.
- **No screen flash:** Disable bright flashes (explosions, lightning, alerts).
- **Fixed horizon:** If the camera tilts (banking), disable the tilt (keep the horizon level).

**CPU cost:** GPU improvement (no particle systems, no shake calculations). CPU: minimal improvement.
**Memory cost:** Negligible.
**Complexity:** Low. A toggle that disables motion effects.

### 7.4 Text-to-Speech (TTS)

**Goal:** All UI text can be read aloud by TTS.

**Features:**
- **Hover-to-speak:** Hover over any text element → hear it read aloud.
- **Auto-narrate key events:** Automatically narrate significant state changes (incoming communication, approaching destination, warning).
- **Adjustable speech rate:** Slow (50% speed) to fast (200% speed).
- **Selectable voice:** Choose from available TTS voices (gender, accent, language).
- **Read entire screen:** Button to read all visible text (useful for players who want a "tour" of the screen).

**CPU cost:** 5–20% CPU (when active).
**Memory cost:** 50–200 MB (TTS model).
**Complexity:** Low–Medium. Reuse the same TTS engine from the audio descriptions system.

### 7.5 Dyslexia-Friendly Fonts

**Goal:** Provide font options that are easier to read for players with dyslexia.

**Features:**
- **Font selection dropdown:**
  - Default (system font).
  - OpenDyslexic (open-source dyslexia-friendly font).
  - Lexend (designed for reading fluency).
  - Open Sans (clean, high legibility).
  - Verdana (wide spacing, designed for screen reading).
- **Font size slider:** 80% to 200% (default is 100%).
- **Letter spacing:** Adjustable (-0.05em to 0.2em).
- **Line height:** Adjustable (1.0 to 2.0).
- **Word highlighting:** Optional — highlights one word at a time as it is read aloud.
- **Syllable highlighting:** Optional — highlights one syllable at a time.
- **Dark mode / light mode / sepia mode:** Background color options.

**CPU cost:** Negligible (font rendering is cheap).
**Memory cost:** Negligible (font files are typically 1–5 MB each).
**Complexity:** Low.

### 7.6 Reduced Complexity Mode

**Goal:** Simplify game mechanics for players who find the full game overwhelming.

**Features:**
- **Disable advanced mechanics:**
  - Combat → Simplified (one-button attack, automatic aiming).
  - Trading → Simplified (auto-buy lowest, auto-sell highest).
  - Diplomacy → Simplified (auto-respond to comms).
  - Engineering → Simplified (auto-optimize builds).
  - Science → Simplified (auto-collect, auto-analyze).
- **Simplify resource management:**
  - Fewer resources to manage (combine multiple resources into one).
  - Slower resource consumption.
  - Auto-replenishment (resources regenerate over time).
- **Auto-complete simple tasks:**
  - Auto-collect resources from buildings.
  - Auto-build next structure.
  - Auto-assign tasks to workers.
- **Guided progression:**
  - Step-by-step quests (one step at a time).
  - "What should I do next?" button shows the next recommended action.
  - Visual arrow pointing to the next action target.
- **Pause at any time:**
  - No time pressure.
  - Enemies and events paused when game is paused.
  - Resources do not deplete when paused.

**CPU cost:** Negligible (fewer systems running = slightly less CPU).
**Memory cost:** Negligible (same game data, fewer active systems).
**Complexity:** High. Requires significant game logic refactoring to support modular mechanics.

### 7.7 Contextual Hints

**Goal:** Show contextual hints when the player is stuck or confused.

**Implementation:**
1. **Inactivity detection:** If the player does not interact for X seconds (configurable: 15s, 30s, 60s, 120s, never), show a contextual hint.
2. **Failure detection:** If the player fails an action Y times (configurable: 1, 2, 3), show a contextual hint.
3. **Context awareness:** Hints are specific to the current scale, situation, and available actions:
   - On a planet with no colonists: "You need to build housing to attract colonists."
   - Low fuel: "Your fuel is running low. You can refine fuel at a refinery."
   - Incoming threat: "A hostile ship is approaching. You can defend yourself with weapons."
4. **Hint dismissal:** Player can dismiss or snooze hints.
5. **Hint frequency:** Maximum one hint every 30 seconds (to avoid overwhelming the player).
6. **Hint types:**
   - **Informational:** "You can zoom in by scrolling."
   - **Instructional:** "Click on the building to select it."
   - **Warning:** "Your colony is running low on food."
   - **Encouragement:** "Great job! You've built your first colony."

**CPU cost:** Negligible (inactivity detection and hint management are cheap).
**Memory cost:** Negligible (hint text is small).
**Complexity:** Medium. Requires a hint management system tied to game state.

### 7.8 Cognitive Accessibility Settings Summary

| Setting | CPU Cost | Memory Cost | Complexity |
|---------|----------|-------------|-----------|
| Simplified UI | Minimal | Negligible | Medium |
| Reduced motion | GPU improvement | Negligible | Low |
| TTS | 5–20% | 50–200 MB | Low–Medium |
| Dyslexia fonts | Negligible | 1–5 MB | Low |
| Reduced complexity | Negligible | Negligible | High |
| Contextual hints | Negligible | Negligible | Medium |
| High contrast | Negligible | Negligible | Low |
| Color-blind mode | Negligible | Negligible | Low |
| Text scaling | Negligible | Negligible | Low |

---

## 8. Audio + Accessibility Integration

### 8.1 The Problem

Audio and accessibility are not separate concerns — they interact in meaningful ways. A blind player needs audio descriptions to understand the visual world. A deaf player needs captions to understand the audio world. A player with both visual and hearing impairments needs haptic feedback to understand both. The system must support combinations of accessibility features gracefully.

### 8.2 The Cascading Fallback Model

The primary model for accessibility integration is a **cascading fallback chain**:

```
Visual Information
    ↓ (player cannot see)
Audio Description / Sonification
    ↓ (player cannot hear)
Captions / Visual Indicators
    ↓ (player cannot see or hear)
Haptic Feedback / Tactile Indicators
    ↓ (player cannot feel)
Text Description (screen reader accessible)
```

**Application:**
- **Blind player:** Visual → Audio Description (primary) → Sonification (secondary) → Haptic (tertiary).
- **Deaf player:** Audio → Captions (primary) → Visual Indicators (secondary) → Haptic (tertiary).
- **Blind and Deaf player:** Audio + Visual → Haptic (primary) → Text (secondary).
- **Cognitive impairment:** Simplified UI + Reduced Motion + TTS + Hints (all active simultaneously).

### 8.3 Audio-Visual-Haptic Coordination

When an event occurs (e.g., an alert), all active accessibility channels fire:

| Event | Visual | Audio | Haptic | Caption |
|-------|--------|-------|--------|---------|
| Incoming alert | Flashing red border | Beep tone | Single pulse | "Incoming alert" |
| Collision warning | Red screen flash | Siren + "Collision warning" | Rapid pulses | "Collision warning — reduce speed" |
| Resource depleted | Grayed-out icon | Low tone | Long vibration | "Fuel depleted — refuel needed" |
| Colonist arrival | Animated arrow | Door chime | Gentle pulse | "Colonists have arrived" |
| Enemy detected | Red triangle | Alarm | Sustained rumble | "Hostile ship detected" |

**Coordination rules:**
1. **Same event, multiple channels:** All active channels fire simultaneously for the same event.
2. **Different events, same channel:** If multiple events fire at once, the channel handles priority (see 10.3 Multiplayer Audio — Priority Audio).
3. **Synchronization:** Visual, audio, and haptic events must fire within 50 ms of each other (human perception threshold for synchrony).

### 8.4 Integration Approaches

#### Approach A: Comprehensive Accessibility (Recommended)

**Description:** All accessibility features work together as an integrated system.

**Requirements:**
1. **Accessibility profile:** A set of choices (blind, deaf, motor impairment, cognitive impairment, etc.) that the player selects at setup. The profile drives automatic adjustments.
2. **Automatic adjustment:** The game automatically adjusts based on the profile:
   - Blind → Enable audio descriptions, reduce visual elements, enable sonification.
   - Deaf → Enable captions, enable visual indicators, reduce reliance on audio cues.
   - Motor impairment → Enable keyboard navigation, gamepad support, large hitboxes, assisted aiming.
   - Cognitive impairment → Enable simplified UI, reduced motion, contextual hints, dyslexia fonts.
3. **Manual override:** Players can override any automatic adjustment. The profile is a starting point, not a constraint.
4. **Audio-visual-haptic coordination:** All active channels fire simultaneously for each event (see above).
5. **Consistent patterns:** The same event always triggers the same pattern across channels (e.g., alert = red flash + low beep + double pulse).
6. **Accessibility dashboard:** A single screen where the player can adjust every accessibility feature independently.

**CPU cost:** Additional integration layer ≈ 0.5–2% CPU (coordination logic, profile management, automatic adjustments).
**Memory cost:** Accessibility profiles + all feature implementations ≈ 200–500 MB (including TTS models, audio descriptions, haptic patterns).
**Complexity:** High. Requires deep integration between all systems.

#### Approach B: Modular Accessibility

**Description:** Players choose individual features to enable. No automatic adjustment.

**Requirements:**
1. **Individual toggles:** Every accessibility feature has its own toggle. No profiles.
2. **No coordination:** Features work independently (audio descriptions can be on while captions are off).
3. **No profile presets:** No "blind profile" — the player must manually enable everything.
4. **No cross-channel coordination:** Visual, audio, and haptic channels fire independently (may cause synchronization issues).

**CPU cost:** Same as the sum of individual features (no coordination overhead).
**Memory cost:** Same as the sum of individual features.
**Complexity:** Medium. Easier to implement but provides a worse experience (player must configure everything manually).

#### Approach C: Minimal Accessibility

**Description:** Only keyboard navigation and high contrast mode.

**Requirements:**
1. Keyboard navigation.
2. High contrast mode.
3. Color-blind-safe palette.

**CPU cost:** Negligible.
**Memory cost:** Negligible.
**Complexity:** Low.

### 8.5 Accessibility Feature Matrix

| Feature | Comprehensive | Modular | Minimal | Notes |
|---------|--------------|---------|---------|-------|
| Screen reader support | ✅ | ✅ | ✅ | Standard web accessibility |
| Audio descriptions | ✅ | Optional | ❌ | TTS or pre-recorded |
| Sonification | ✅ | Optional | ❌ | Data → sound mapping |
| Captions | ✅ | Optional | ❌ | For all audio |
| High contrast mode | ✅ | Optional | ✅ | Black/white theme |
| Color-blind mode | ✅ | Optional | ✅ | Safe palettes |
| Dyslexia-friendly fonts | ✅ | Optional | ❌ | OpenDyslexic, Lexend |
| Reduced motion | ✅ | Optional | ❌ | Disable camera shake, particles |
| Simplified UI | ✅ | Optional | ❌ | Less clutter, fewer options |
| Keyboard navigation | ✅ | Optional | ✅ | Full keyboard playability |
| Gamepad support | ✅ | Optional | ❌ | Full gamepad + remapping |
| Voice commands | ✅ | Optional | ❌ | Speech recognition |
| Eye tracking | ✅ | Optional | ❌ | Gaze-based input |
| Single-button mode | ✅ | Optional | ❌ | Dwell-time, cycling |
| Haptic feedback | ✅ | Optional | ❌ | Controller vibration |
| Reduced complexity mode | ✅ | Optional | ❌ | Simplified mechanics |
| Contextual hints | ✅ | Optional | ❌ | Help when stuck |
| Text-to-speech (UI) | ✅ | Optional | ❌ | Read aloud all UI text |
| Text scaling | ✅ | Optional | ❌ | 80–200% scaling |

---

## 9. Audio Memory Budget

### 9.1 Overview

Audio data is expensive. Every sound effect, music track, and audio description takes up storage and runtime memory. At 7 scales, with both procedural and static audio, the total audio budget must be carefully managed.

### 9.2 Audio Sample Budget by Scale

#### Galaxy Scale

| Sound Type | Count | Avg Size (OGG 64kbps) | Total |
|-----------|-------|----------------------|-------|
| Ambient loops (cosmic hum, fleet hum) | 10–20 | 200–500 KB | 2–10 MB |
| Cosmic events (distant thunder, pulsars) | 5–10 | 300–800 KB | 1.5–8 MB |
| **Subtotal** | **15–30** | | **3.5–18 MB** |

#### Solar System Scale

| Sound Type | Count | Avg Size (OGG 64kbps) | Total |
|-----------|-------|----------------------|-------|
| Engine hums (per engine type × variants) | 10–20 | 200–500 KB | 2–10 MB |
| Comms chirps, beeps, static | 30–60 | 50–150 KB | 1.5–9 MB |
| System alerts (warning, caution, normal) | 15–30 | 50–100 KB | 0.75–3 MB |
| System events (beacon, dock, launch) | 20–40 | 200–500 KB | 4–20 MB |
| **Subtotal** | **75–150** | | **8.25–42 MB** |

#### Planet Scale

| Sound Type | Count | Avg Size (OGG 64kbps) | Total |
|-----------|-------|----------------------|-------|
| Weather sounds (wind, rain, storm) | 20–40 | 300–800 KB | 6–32 MB |
| Wildlife calls (per species × calls) | 50–150 | 50–150 KB | 2.5–22.5 MB |
| Atmospheric sounds (entry roar, turbulence) | 10–20 | 300–600 KB | 3–12 MB |
| Geological sounds (earthquake, lava, ice) | 10–20 | 300–600 KB | 3–12 MB |
| **Subtotal** | **90–230** | | **14.5–78.5 MB** |

#### City Scale

| Sound Type | Count | Avg Size (OGG 64kbps) | Total |
|-----------|-------|----------------------|-------|
| Engine noises (per vehicle type) | 20–40 | 200–500 KB | 4–20 MB |
| Traffic sounds (pass-by, idling) | 30–60 | 200–500 KB | 6–30 MB |
| Construction (hammer, drill, crane) | 10–20 | 200–400 KB | 2–8 MB |
| People (crowd murmur, individual voice) | 50–150 | 50–150 KB | 2.5–22.5 MB |
| Sirens/alarm (police, fire, medical) | 10–20 | 100–300 KB | 1–6 MB |
| Music (district-specific, loopable) | 20–40 | 500 KB–1 MB | 10–40 MB |
| Shop/stand sounds (chime, cash register) | 20–40 | 50–100 KB | 1–4 MB |
| **Subtotal** | **160–370** | | **26.5–130.5 MB** |

#### Interior Scale

| Sound Type | Count | Avg Size (OGG 64kbps) | Total |
|-----------|-------|----------------------|-------|
| Room ambiance (HVAC, fan, silence) | 10–20 | 300–600 KB | 3–12 MB |
| Footsteps (per surface type) | 10–20 | 50–100 KB | 0.5–2 MB |
| Door sounds (open, close, slide) | 10–20 | 50–100 KB | 0.5–2 MB |
| Equipment sounds (machine, computer) | 15–30 | 100–300 KB | 1.5–9 MB |
| **Subtotal** | **45–90** | | **5.5–25 MB** |

#### Room Scale (Sub-room)

| Sound Type | Count | Avg Size (OGG 64kbps) | Total |
|-----------|-------|----------------------|-------|
| Intimate sounds (page, clock, breathing) | 20–50 | 20–60 KB | 0.4–3 MB |
| Personal items (keyboard, pen, cup) | 20–40 | 20–50 KB | 0.4–2 MB |
| **Subtotal** | **40–90** | | **0.8–5 MB** |

### 9.3 Total Audio Budget

| Category | Min (MB) | Max (MB) |
|----------|----------|----------|
| Galaxy | 3.5 | 18 |
| Solar System | 8.25 | 42 |
| Planet | 14.5 | 78.5 |
| City | 26.5 | 130.5 |
| Interior | 5.5 | 25 |
| Room | 0.8 | 5 |
| **Total static audio** | **59 MB** | **299 MB** |

**This is the budget for static (pre-recorded) audio only.** Procedural audio (synthesis, granular) adds near-zero storage cost.

**With audio descriptions (TTS-generated, text-based):** Near-zero storage (just the text strings).
**With audio descriptions (pre-recorded, voice-acted):** +100–300 MB (1000 clips × 100–300 KB each).

### 9.4 Runtime Memory Budget

| Component | Size |
|-----------|------|
| Audio engine base (Web Audio + AudioWorklet) | 50–150 MB |
| Pre-loaded audio buffers (active scale) | 10–50 MB (scale-dependent) |
| Procedural audio code | 1–5 MB |
| HRTF meshes | 2–5 MB |
| **Total runtime memory (typical)** | **63–210 MB** |

### 9.5 Audio Loading Strategy

**Recommended strategy: Progressive loading with scale-based culling.**

1. **Initial load (game launch):** Load only the audio for the starting scale (e.g., Galaxy) + a small buffer of the next scale (e.g., Solar System).
   - Initial load: ~10–30 MB of audio.

2. **On scale transition:** As the player approaches a new scale, pre-load the audio for that scale in the background (while the current scale is still active).
   - Background loading: 10–50 MB.
   - When the transition completes, unload the previous scale's audio.

3. **On-demand loading:** For rare sounds (e.g., a specific wildlife call), load the sample only when first needed, then cache it for future use.
   - Lazy loading: 0.05–0.5 MB per on-demand load.

4. **Streaming:** For long audio (music tracks, 60-second ambient loops), stream from disk rather than loading entirely into memory.
   - Streaming: ~1–5 MB buffer in memory at any time.

**TODO:** Determine the exact pre-loading and culling strategy. Implement a prototype to measure real-world load times and memory usage.

---

## 10. Multiplayer Audio

### 10.1 Overview

In a multiplayer setting, the audio system must handle sound sources from multiple players and NPCs simultaneously. This introduces challenges in spatial culling (not all player audio should be audible to all players), priority management (if 16 players are shouting, the local player cannot hear all of them), bandwidth (audio streaming over a network is expensive), latency (network lag affects audio synchronization), and scale consistency (two players at different scales should hear appropriate audio from each other).

### 10.2 Spatial Audio Culling

#### Approach A: Distance-Based Audio (Recommended for v1)

Only hear players within a certain distance.

**Distance thresholds per scale:**

| Scale | Max Audible Distance | Rationale |
|-------|---------------------|-----------|
| Galaxy | N/A (no direct audio) | Too far for audio — only comms |
| Solar System | 500 km | Ship engines and comms are audible |
| Planet Approach | 50 km | Engine roar and wind |
| Planet Surface | 5 km | Atmospheric propagation limit |
| City | 500 m | Urban sound propagation limit |
| Interior | 20 m | Through-wall attenuation |
| Room | 5 m | Room size limit |

**Implementation:**
1. Maintain a list of all players/NPCs in the current simulation.
2. For each player, calculate distance to the local player.
3. If distance > threshold → mute that player's audio (skip all processing).
4. If distance < threshold → calculate attenuation based on distance (inverse-square law) and apply filtering.

**CPU cost:** Distance calculation for N players ≈ O(N). For 100 players: ~0.1% CPU.
**Bandwidth cost:** Send player positions + audio events only for nearby players.

**Pros:** Simple, efficient, realistic.
**Cons:** May miss important audio cues from distant players (a distant siren warning of danger).

#### Approach B: Priority Audio (Future Enhancement)

At any given time, only the "loudest" or most important N sounds from other players are audible.

**How it works:**
1. Gather all active audio sources from other players.
2. Score each source: `score = volume × importance × (1 / distance)`.
3. Play the top-N sources (N = 4–8 depending on scale and context).
4. Mute all others.

**Pros:** Prevents audio clutter (all players' engines at once).
**Cons:** Loses information (player 2's explosion is silent because player 1's engine is louder).

**CPU cost:** Scoring and sorting N sources ≈ O(N log N). For 100 players: ~1% CPU.

#### Approach C: Hybrid — Distance + Priority (Recommended for v2+)

Combine distance-based culling with priority-based mixing:
1. Cull by distance (as in Approach A).
2. Score remaining sources by priority (as in Approach B).
3. Play the top-N sources.

**CPU cost:** Distance culling + scoring + sorting ≈ 1–2% CPU for 100 players.
**Bandwidth cost:** Send position + audio events for nearby players only, with LOD (Level of Detail):
  - Very close (< 10 m): Full audio quality (48 kHz, stereo).
  - Close (10–100 m): Reduced quality (22.05 kHz, mono).
  - Far (> 100 m): Reduced quality further (11.025 kHz, mono) + fewer audio sources.
  - Very far (> 500 m): Event flags only (no audio — just "event occurred at position X").

### 10.3 Audio Priority and Mixing

When multiple audio sources compete for playback, use a priority system:

**Priority levels:**

| Priority | Examples | Ducking |
|----------|----------|---------|
| P0 (Critical) | Collision warning, hull breach, incoming missile | Duck everything else to 20% |
| P1 (High) | Comms from leader, alarm, emergency broadcast | Duck non-essential audio to 50% |
| P2 (Medium) | Comms from ally, notification, event | No ducking |
| P3 (Low) | Ambient sounds, background music | Duck to 80% when P2/P1/P0 plays |
| P4 (Background) | Ambient wind, traffic hum, crowd murmur | Duck to 50% when anything else plays |

**Ducking implementation:**
- When a higher-priority sound plays, reduce the volume of lower-priority sounds:
  - P0: Lower all non-P0 sounds by 80% (20% remaining).
  - P1: Lower all non-P1/P0 sounds by 50%.
  - P2: No ducking.
  - P3: When P4 plays, reduce P3 by 20%.
  - P4: When P3+ plays, reduce P4 to 50%.

**TODO:** Define the exact priority levels and ducking amounts. Playtest required to find the right balance.

### 10.4 Audio Event Network Protocol

**TODO:** The following must be designed and implemented:

1. **Audio event format:** How audio events are sent over the network.
   - Recommended: Binary format with a fixed header and variable payload.
   - Header: event type (1 byte), source ID (4 bytes), distance (2 bytes), volume (1 byte), flags (1 byte).
   - Payload: depends on event type (sample name, parameters, position data).

2. **Audio event types:**
   - `SAMPLE_PLAY` — Play a pre-recorded sample.
   - `PARAM_UPDATE` — Update parameters of an active source (volume, pitch, filter).
   - `SOURCE_START` — Start a new procedural source.
   - `SOURCE_STOP` — Stop a procedural source.
   - `COMMS_AUDIO` — Voice communication audio stream.

3. **Compression:** Audio data should be compressed before sending:
   - OGG Vorbis at 32 kbps for voice/comms (small payload, acceptable quality).
   - Raw PCM for short effects (< 500 ms).

4. **Bandwidth budget:**
   - Target: 100–200 kbps per player for audio.
   - For 16 players: 1.6–3.2 Mbps total audio bandwidth.
   - This is well within typical broadband capacity (50+ Mbps download).

5. **Synchronization:** How to keep audio synchronized across players:
   - Use a shared game clock (NTP-based or game-internal).
   - Client-side prediction: Local player hears audio immediately; other players hear it with network latency compensation.
   - Audio latency budget: 100 ms total (50 ms network + 50 ms processing).

6. **Audio LOD (Level of Detail):**
   - Close players: Full audio quality.
   - Mid-range players: Reduced quality (lower sample rate, mono).
   - Far players: Event flags only (no audio stream).
   - Very far players: Nothing (not in culling radius).

### 10.5 Maximum Simultaneous Players Audible

**Recommendation: Maximum 16 players audible simultaneously.**

Rationale:
- Beyond 16 simultaneous audio sources, the audio mix becomes cluttered and indistinguishable.
- Even with priority-based mixing, 16 sources at full priority is the maximum the human ear can meaningfully distinguish.
- Network bandwidth for 16 players at 100 kbps each = 1.6 Mbps (acceptable).
- CPU cost for 16 sources ≈ 2–4% (with culling, fewer sources are actively processed).

**When more than 16 players are nearby:**
- Apply stricter culling (reduce distance threshold).
- Apply stricter priority mixing (only play the top-8 most important sources).
- Suppress less important sources entirely (comms from non-allies, ambient from non-critical sources).

### 10.6 Multiplayer Audio Summary

| Aspect | Recommendation |
|--------|---------------|
| Culling strategy | Distance-based (v1), Hybrid (v2+) |
| Priority mixing | P0–P4 priority levels with ducking |
| Max simultaneous | 16 players (configurable) |
| Audio LOD | 4 levels (full, reduced, event-only, none) |
| Bandwidth budget | 100–200 kbps per player |
| Compression | OGG 32 kbps (voice), raw PCM (short effects) |
| Synchronization | Shared game clock + client prediction |
| Network latency budget | 100 ms total |

---

## Appendix A: Glossary

| Term | Definition |
|------|-----------|
| **HRTF** | Head-Related Transfer Function — a mathematical model of how sound reaches each ear, accounting for the shape of the head, torso, and pinnae. Used for binaural 3D audio rendering. |
| **RT60** | Reverberation time — the time it takes for a sound to decay by 60 dB in a room. A key measure of room acoustics. |
| **SPL** | Sound Pressure Level — the measure of sound loudness in decibels (dB SPL). 0 dB SPL ≈ threshold of hearing; 120 dB SPL ≈ threshold of pain. |
| **Grain** | In granular synthesis, a short audio fragment (typically 1–100 ms). Many grains played simultaneously create a continuous sound texture. |
| **Convolution** | A mathematical operation used for realistic reverb. The dry audio is convolved with an impulse response (IR) to produce the reverberated output. |
| **Doppler shift** | The change in frequency of a sound wave due to relative motion between the source and the listener. Approaching sources sound higher; receding sources sound lower. |
| **Sonification** | The conversion of data into sound for the purposes of accessibility, data exploration, or gameplay. |
| **Audio LOD** | Audio Level of Detail — reducing the quality or quantity of audio sources based on distance, importance, or available resources. |
| **Crossfeed** | A filtering technique that simulates the natural cross-path of sound (sound from the left speaker reaching the right ear through the head). Reduces listening fatigue on headphones. |
| **Ducking** | Automatically reducing the volume of one audio source when another plays. Used for comms priority, alert ducking, and music ducking. |
| **Impulse Response (IR)** | A recording of how a space responds to a brief, impulsive sound. Used to simulate the reverb characteristics of a space. |
| **Binaural audio** | 3D audio designed to be heard through headphones, using HRTF to create the illusion of sound coming from specific directions. |
| **Ambient Occlusion (audio)** | The reduction of sound intensity in enclosed or cluttered spaces due to absorption and scattering. |
| **Audio Worklet** | A Web Audio API feature that allows custom DSP (Digital Signal Processing) code to run in a separate thread, avoiding the main-thread blocking behavior of the deprecated ScriptProcessorNode. |

---

## Appendix B: TODO Registry

### Audio
- [ ] Determine the exact atmospheric absorption model (ISO 9613-1 vs. custom formula).
- [ ] Define warp speed audio behavior: Doppler capping threshold, warp sweep sound parameters per warp factor.
- [ ] Benchmark procedural audio CPU costs on target hardware (Chrome desktop, Firefox desktop, mobile Safari).
- [ ] Define comms channel limits: maximum simultaneous comms channels per player (recommendation: 4).
- [ ] Define radio filter parameters: bandpass frequencies, rolloff slope, compression amount.
- [ ] Define crossfade durations per transition type (playtest validation required).
- [ ] Create a complete list of multi-scale audio sources with profiles per scale.
- [ ] Finalize procedural audio seed management strategy (world seed → audio seed mapping).
- [ ] Determine the exact HRTF dataset to use (KEMAR, MIT HRTF, custom).
- [ ] Determine near-field HRTF correction algorithm.
- [ ] Define the exact atmospheric filter model per planet type.
- [ ] Determine the crossfade curve shape per transition type (piecewise cubic? exponential?).
- [ ] Define the exact wind masking model (wind speed → noise floor increase).
- [ ] Define the exact terrain occlusion model (ray-cast per source? spatial partition?).
- [ ] Define the city occlusion model (building occluders: simple boxes? detailed mesh?).
- [ ] Define the urban reverb model (image-source? empirical?).
- [ ] Define the exact room impulse response computation approach (real-time formula? pre-computed lookup?).
- [ ] Determine the TTS engine: local (Coqui) vs. cloud (Azure/Google) vs. hybrid.
- [ ] Define the complete audio description list (every state that needs a description).
- [ ] Define the complete sonification map (every data point → audio parameter).
- [ ] Determine the exact HRTF dataset and near-field correction.
- [ ] Determine the exact comms channel limits.
- [ ] Define the exact atmospheric filter parameters.

### Accessibility
- [ ] Determine the exact UI rendering technology (DOM vs. Canvas/WebGL). This affects screen reader implementation.
- [ ] Select the TTS engine (Coqui XTTS, Azure TTS, etc.).
- [ ] Define the complete sonification map (every data point → audio parameter).
- [ ] Create a per-scale accessibility checklist.
- [ ] Define the complete single-button interaction model.
- [ ] Decide if voice commands are v1 scope (recommendation: v2).
- [ ] Define the minimum viable experience for blind and deaf players.
- [ ] Design the audio event protocol for multiplayer.
- [ ] Design the audio LOD system for multiplayer.
- [ ] Determine the network audio bandwidth budget per player (recommendation: 100–200 kbps).
- [ ] Implement the accessibility profile system (comprehensive vs. modular vs. minimal).
- [ ] Define the priority levels for accessibility features (conflict resolution).
- [ ] Determine the exact CVD-safe palette (test with CVD simulators).
- [ ] Define the exact single-button interaction model.

### Performance
- [ ] Benchmark Web Audio API performance on target platforms (Chrome, Firefox, Safari, mobile).
- [ ] Determine the audio budget per frame (recommendation: 5–10% CPU for all audio).
- [ ] Define the audio source culling strategy (when to stop a source vs. keeping it silently loaded).
- [ ] Determine the audio streaming strategy (preload vs. on-demand vs. continuous streaming).
- [ ] Profile the hybrid audio engine on target hardware.

---

## Appendix C: Acoustics Reference

### Speed of Sound

| Medium | Speed (m/s) | Notes |
|--------|------------|-------|
| Air (20°C, sea level) | 343 | Standard reference |
| Air (0°C, sea level) | 331 | Colder air → slower sound |
| Air (40°C, sea level) | 355 | Hotter air → faster sound |
| Water (20°C) | 1,482 | ~4.3× faster than air |
| Steel | 5,960 | ~17× faster than air |
| Vacuum | 0 | Sound cannot propagate |

### Typical Sound Levels

| Source | SPL (dB) | Distance |
|--------|----------|----------|
| Threshold of hearing | 0 | — |
| Whisper | 20–30 | 1 m |
| Normal conversation | 60 | 1 m |
| Busy street | 70–80 | 10 m |
| Siren | 100–120 | 100 m |
| Jet engine (takeoff) | 140 | 30 m |
| Pain threshold | 120–130 | — |

### Absorption Coefficients (Sabins per m²)

| Material | 125 Hz | 500 Hz | 2000 Hz |
|----------|--------|--------|---------|
| Concrete | 0.02 | 0.02 | 0.02 |
| Brick (painted) | 0.14 | 0.04 | 0.04 |
| Wood panel | 0.17 | 0.07 | 0.07 |
| Glass (single pane) | 0.35 | 0.18 | 0.07 |
| Carpet (thick) | 0.15 | 0.40 | 0.60 |
| Curtains | 0.11 | 0.39 | 0.73 |
| Occupants (people) | 0.50 | 0.56 | 0.64 |
| Open window | 1.00 | 1.00 | 1.00 | (total absorption)

### Atmospheric Absorption (dB/km) at 20°C, 50% RH

| Frequency | α (dB/km) |
|-----------|-----------|
| 100 Hz | 0.002 |
| 200 Hz | 0.004 |
| 500 Hz | 0.01 |
| 1 kHz | 0.03 |
| 2 kHz | 0.08 |
| 4 kHz | 0.25 |
| 8 kHz | 1.0 |
| 16 kHz | 6.0 |
