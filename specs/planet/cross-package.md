# CITY-PLANET — Cross-package notes

This note lists what other repositories provide for the editable planet and for the devices without a planet view. Each owner holds its own rows, named here. The city side of the seam is `CITY-SOURCE-R014.1` to `CITY-SOURCE-R014.7`.

## Arbora

| Part | Provider row | Used by |
|---|---|---|
| World record, policy and rights | `ARBORA-FLEET-R160.1` | `CITY-SOURCE-R014.2` |
| Edit log read and append | `ARBORA-FLEET-R160.2` | `CITY-SOURCE-R014.2`, `CITY-SOURCE-R014.3` |
| Snapshots, history and trim | `ARBORA-FLEET-R160.3` | `CITY-SOURCE-R014.2`, `CITY-PLANET-R019.12` |
| The grant and its six facts | `ARBORA-FLEET-R160.4` | `CITY-SOURCE-R014.3` |
| Approval of one brush above 32 m | `ARBORA-FLEET-R160.5` | `CITY-SOURCE-R014.7`, `CITY-PLANET-R019.9` |
| Create, policy, recipe, reset, restore and delete | `ARBORA-FLEET-R160.6` | `CITY-SOURCE-R014.7` |

The shapes and refusals are in [the source contract](../source/contracts/planet-operations.md). The city never calls a store.

## Medulla

| Part | Provider row | Used by |
|---|---|---|
| Ordered append with an expected offset | `MEDULLA-DURABLE-KERNEL-R899` | `ARBORA-FLEET-R160.2` |
| A read that costs only its page | `MEDULLA-DURABLE-KERNEL-R900` | `ARBORA-FLEET-R160.2` |
| Trim of named entries | `MEDULLA-DURABLE-KERNEL-R898` | `ARBORA-FLEET-R160.3` |
| Versioned key-value records | `MEDULLA-DURABLE-KERNEL-R102.3` | `ARBORA-FLEET-R160.1` and `ARBORA-FLEET-R160.3` to `ARBORA-FLEET-R160.6` |

The log is the existing stream log of the engine. No new store exists for the planet.

## Understory

| Part | Provider row | Used by |
|---|---|---|
| The planet link | `UNDERSTORY-SURFACES-R030.1` | `CITY-PERF-R019.7` |
| The install page | `UNDERSTORY-SURFACES-R030.3` | `CITY-PERF-R019.7` |
| The phone view, read only | `UNDERSTORY-SURFACES-R030.4`, `UNDERSTORY-SURFACES-R030.5` | the player on a phone |

The app link is `understory://planet` with `world`, `body` and `at`. The app draws with its own renderer and links the ground kernel of `CITY-PACKAGE-R015`.
