# CITY-PERF — Data model

## Shares of one frame

Milliseconds of GPU time, p95, at 2560 by 1440 with the upscaler on the planet reference GPU host (`CITY-PERF-R019.1`).

| System | Share |
|---|---|
| Ground generation | 0.8 |
| Ground splats and light | 2.4 |
| Far field | 0.3 |
| Air | 0.5 |
| Clouds | 1.0 |
| Plants | 1.3 |
| Water drawing | 0.4 |
| Water window | 0.4 |
| City, people and animals | 0.6 |
| Small layers: snow, volumes, map | 0.1 |
| Upscaler and interface | 0.3 |
| Margin | 0.23 |
| Sum | 8.33 |

## Scenes and ceilings

Each scene runs by `pnpm run perf:scene` (`CITY-PERF-R019.4`).

| Scene | Ceiling |
|---|---|
| clouds | 2.5 ms GPU p95 |
| atmosphere | 1.0 ms GPU p95 |
| volumes | 1.0 ms GPU p95 |
| vista | 3.0 ms GPU p95 with 1 million plants |
| water | the caps of `CITY-PERF-R018` |
| caves | 3.0 ms GPU p95 for the ground pass with 8 lamps |
| snow | 0.3 ms GPU p95 |
| wildfire | 1.0 ms GPU p95 |
| fauna | 0.5 ms GPU p95 |
| hexmap | 0.2 ms GPU p95 |
| erosion | 8 s for one body on the reference CPU |
| lava | 2 ms for one step on the reference CPU |
| descent | 33 ms for the longest frame |
| stability | 1.5 ground, 1.0 clouds, 2.0 plants |

## Memory of the planet view

MiB of GPU memory (`CITY-PERF-R019.6`).

| Part | desktop | laptop |
|---|---|---|
| Ground store | 1984 | 896 |
| Plants | 448 | 192 |
| Textures and materials | 256 | 128 |
| Targets and history | 256 | 160 |
| Water | 96 | 64 |
| Air and clouds | 64 | 64 |
| Reserve | 96 | 32 |
| Sum | 3200 | 1536 |

## Device classes

| Class | Who | What it gets |
|---|---|---|
| full | desktop or laptop profile, device gate passed | every system |
| reduced | gate passed, less than 1536 MiB | ground, water, air, plants at half density, no volumes |
| handoff | every phone and every browser that fails the gate | galaxy, system map, island, claims, messages, still globe, button to the app |

## Governor steps

In this order, one for each step: volume records, cloud steps, plant density beyond 200 m, bounce lights, splat size limit, internal height (`CITY-PERF-R019.2`).

## State machine: quality-governor

The governor of `CITY-PERF-R019.2`. `over-last` is the step to the last entry of the list, and `under-first` the step back to none.

| From | Event | To |
|---|---|---|
| `full` | `over` | `lowered` |
| `lowered` | `over` | `lowered` |
| `lowered` | `over-last` | `floor` |
| `lowered` | `under` | `lowered` |
| `lowered` | `under-first` | `full` |
| `floor` | `under` | `lowered` |

Initial: `full`
Terminal: none, the governor runs for as long as the view
Refusal: `GOVERNOR_STATE_ILLEGAL`
Illegal pairs: `full` with `over-last`, `under`, `under-first`; `floor` with `over`, `over-last`, `under-first`.

## State machine: planet-availability

The class of `CITY-PERF-R019.7`. The first class is chosen once. A lost device is probed once more.

| From | Event | To |
|---|---|---|
| `unknown` | `probe` | `probing` |
| `probing` | `pass` | `full` |
| `probing` | `pass-small` | `reduced` |
| `probing` | `fail` | `handoff` |
| `full` | `choose-lower` | `reduced` |
| `reduced` | `choose-lower` | `handoff` |
| `full` | `device-lost` | `probing` |
| `reduced` | `device-lost` | `probing` |

Initial: `unknown`
Terminal: `handoff`
Refusal: `PLANET_CLASS_ILLEGAL`
Illegal pairs: `unknown` with `pass`, `pass-small`, `fail`, `choose-lower`, `device-lost`; `probing` with `probe`, `choose-lower`, `device-lost`; `full` with `probe`, `pass`, `pass-small`, `fail`; `reduced` with `probe`, `pass`, `pass-small`, `fail`; `handoff` with `probe`, `pass`, `pass-small`, `fail`, `choose-lower`, `device-lost`.
