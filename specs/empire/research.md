# CITY-EMPIRE — Research

Findings that shape the governors of [plan.md](plan.md). Nothing here is a runtime requirement; a requirement lives in [requirements.md](requirements.md). Confidence labels: arithmetic means computed from a formula, reasoning means argued from the rows, estimate means an unmeasured design guess.

## Reward terms for offline calibration

The colony governor ships as a fixed table of int8 weights, trained offline in the seeded headless runner on synthetic scenarios. These are the terms of the training objective, with their weights. They are a calibration objective for that offline run and never run in the game.

| Term | Weight |
|---|---|
| Population growth | 2.0 |
| Food surplus | 1.0 |
| Material surplus | 0.8 |
| Defence | 1.5 |
| Happiness | 1.0 |
| Expansion | 0.5 |
| Diversity | 0.3 |

The candidate inputs for a later widening of the colony governor are the threat level, the season, relations with neighbours, the ratio of infrastructure, and the trend over the last 4 ticks of growth, food, materials and energy. The inputs of the citizen layer today (food, housing, jobs, safety, leisure, night, unrest, reserve) hold no trend.

## Rejected design: online learning per settlement

A study proposed one actor network per settlement (32 inputs, three hidden layers of 64 units, 10 softmax outputs), a shared critic, and online policy-gradient training with clipping, a discount of 0.99 and rollouts of 100 ticks. It is rejected for these reasons.

- **Replay.** The simulation must give equal digests from a seed and an input log. Online learning samples actions, runs floating-point back-propagation and changes weights every 100 ticks; none of that replays across engines unless every weight update is logged as an input.
- **Saves.** Float32 weights for one such actor are about 44 KB, about 110 KB as JSON. Ten settlements pass 1.1 MB, more than half of the 2,000,000-character cap of `CITY-RUNTIME-R003.1`. The fixed int8 table is shared by every settlement and adds nothing per settlement.
- **Cost against need.** The actor has about 11,000 parameters, 60 times the 186 of the citizen network, and inference is not the constraint; replay, saves and complexity are.
- **A critic that only trains.** The shared critic grows with the settlement count and exists only for training, which the product does not do on a phone.
- **No evidence of benefit.** The tests of the old governor asserted only that outputs lie between 0 and 1 and sum to 1; "a starving settlement gets more food priority" asserted a range, not an ordering.
- **A muddled output vector.** The 10 priorities overlap (trade and build-trade, research and build-technology, and infrastructure including ports and trade).

If learning is ever wanted, train offline in the seeded headless runner and ship the int8 table, as the empire plan states. The deterministic mapping from priorities to allocation, with terrain modifiers (more food from forest, more defence from mountain), is the shape of the empire allocator and matches `allocateGoals` of `CITY-NPC-R001.2`.
