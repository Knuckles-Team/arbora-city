# Arbora City — Vision

*The city is not a visualization. The city is a place.*

A procedurally generated universe — planets, solar systems, worlds, and the cities built upon them. Every element is seeded, deterministic, and explorable. From the orbital scale down to the street, it is all one continuous, consistent world.

---

## The Scale

### The Universe Layer
**Everything is generated.**

A procedurally generated universe of solar systems, each containing 3–50 planets spanning the full range of planetary types:

- **Dwarf worlds** (radius ~1188 km, circumference ~7461 km) — icy, rocky, ancient. The whole planet fits on screen at low zoom.
- **Moon to Mars sized** (1737–3390 km) — explorable in hours, claimable territory for colonies.
- **Earth to Super-Earth** (5000–12000 km) — the classic city-builder scale. Continents, oceans, mountains, biomes.
- **Neptune to Saturn sized** (24000–58000 km) — ice giants, gas giants with potential moon colonies.
- **Jupiter sized** (69911 km, circumference ~439264 km) — gas giants colonized via floating platform networks. The full circumference is 109,000 km.

Every solar system is unique. Every star, every orbit, every planet's composition, atmosphere, geology, and resources are determined by a seed and a recipe. The same seed always produces the same universe.

### The Planet Layer
**1:1 scale. No tiling. No seams.**

Every planet is a complete world. One meter on screen is one meter in the world. The rendering adapts to scale:

- A dwarf world's entire surface may fit on screen. The colony can be seen in full context.
- An Earth-sized world shows a zoomed window of a 40,075 km circumference. Pan in any direction. The surface is continuous — no chunk loading, no tiling artifacts, no pop-in.
- A gas giant shows the atmosphere as a vertical stack of floating platforms. The horizontal view is a zoomed window of a 439,000 km circumference.

The world boundary is the planetary circumference. There is no edge. There is only the whole planet.

### The City Layer
**Claim a sector. Build a city.**

On any colonizable planet, the player claims territory and builds a city. This is not a single landmark — it's a full city:

- Claim a sector of the planet surface (a region of land).
- Generate the terrain within that sector from the planetary seed.
- Build infrastructure: roads, power, water, zoning, public services.
- Populate with procedurally generated citizens.
- Govern with procedurally generated policies and challenges.

The city is like Cities: Skylines — but built on a procedurally generated planet with procedurally generated terrain, climate, resources, and geography. The city adapts to its environment: a city on a dwarf world is dome-based, a city on an Earth-sized world has streets and districts, a city on a gas giant is a floating platform network.

### The Colonist Layer
**Everyone is a colonist on their own world.**

The player is not an operator of an agent platform. The player is a colonist who has chosen (or been assigned) a planet and a sector, and is building a city from scratch. Every player's world is different. The procedural generation ensures that no two players share the same starting conditions.

The agent platform concept becomes one layer within the city: the city's administration, economy, and infrastructure are powered by agents. The player sees the city *as* a living system — but that system exists on a real planet in a real solar system.

---

## The Pillars

### 1. Procedural Generation
Everything is generated from seeds and recipes. No hand-crafted content. No asset reuse across generations that creates visual repetition. The generation pipeline produces:

- **Solar systems**: star type, orbital layout, planet types, orbits, compositions.
- **Planets**: terrain, atmosphere, geology, biomes, resources, climate, gravity, day length.
- **Cities**: layout, architecture, zoning, infrastructure, traffic patterns, citizen distribution.
- **Characters**: appearance, names, roles, personalities, schedules, relationships.
- **Events**: political events, natural disasters, trade deals, scientific discoveries.

Every element is deterministic. Two players with the same seed see the same universe.

### 2. Scale
The game is playable at every scale:

- **Cosmic**: view the entire solar system, compare planets, plan interplanetary strategy.
- **Planetary**: view the full planet surface, manage resources across continents, terraform.
- **Regional**: zoom into a city region, manage districts, monitor infrastructure.
- **Street**: walk the city, talk to citizens, explore buildings, fly vehicles.
- **Interior**: enter any building, navigate rooms, interact with occupants.

The camera transitions are seamless. No loading screens between scales. Orbital view flows down to street view through a continuous zoom.

### 3. Claiming
The player claims territory. This is not just a colony on a blank slate — it's a claim in a procedurally generated universe that already exists:

- Claim a sector of land on a planet.
- Claim orbital space above a gas giant.
- Claim a research station on a moon.
- Claim a trade route between planets.

Claims are visible, persistent, and defensible. Other colonists may challenge claims.

### 4. Living
The city is alive and independent. It has its own economy, politics, culture, and ecology. The player is a participant, not a god:

- Citizens make decisions without the player.
- Natural systems evolve (erosion, climate change, geological events).
- Other colonists have their own agendas.
- The planet has its own character (storms, earthquakes, resource cycles).

The player influences the city but does not control every detail.

---

## The Layers in Practice

```
COSMOS (solar system generation)
├── Stars (type, luminosity, lifespan)
├── Orbits (ellipse parameters, orbital periods)
├── Planets (radius, composition, atmosphere, resources)
└── Space (star field, nebulae, asteroid belts)

PLANET (1:1 scale world)
├── Terrain (continents, oceans, mountains, rivers)
├── Atmosphere (composition, pressure, weather)
├── Geology (minerals, tectonics, volcanoes)
├── Climate (temperature zones, biomes, day/night)
└── Resources (water, metals, organics, energy)

CITY (sector claim → city build)
├── Terrain modification (zoning, construction)
├── Infrastructure (roads, power, water, transit)
├── Governance (policy, taxation, diplomacy)
├── Economy (trade, production, consumption)
├── Culture (citizens, education, religion)
└── Ecology (environment, pollution, conservation)

COLONIST (player role)
├── Identity (name, background, goals)
├── Agency (decisions, policies, actions)
├── Relations (other colonists, alien species, AI)
└── Legacy (history, achievements, reputation)
```

---

## What This Is Not

This is not:
- A city visualization of an existing system.
- A game that references existing game mechanics.
- A simulation of a specific place or time.
- A game with pre-crafted content that is the primary experience.

This is:
- A procedurally generated universe that can be infinitely explored.
- A game where every player's experience is fundamentally unique.
- A simulation that respects scale — from the orbital to the street.
- A game about claiming, building, governing, and surviving.

---

## The Golden City

The vision is a *golden* city: not in color, but in aspiration. A city built by a colonist on a procedurally generated world, representing the best of what a community can achieve on a new planet. The city is golden because it represents human ingenuity applied to an alien world. It is a beacon on a new horizon.

The golden aesthetic emerges from the generation rules: warm light, reflective surfaces, the glow of civilization against the alien environment. Every city has this quality because every city is a triumph over the environment. The golden city is the ideal state of a colony — a place where the colonists have thrived.

---

## The Long Game

This is not a game that ends. It is a persistent world:

- A player's city can grow from a single dome to a megacity spanning an entire continent.
- Terraforming can transform a frozen dwarf world into a habitable sphere over decades of simulated time.
- Trade routes can connect planets across a solar system.
- Diplomacy can link colonies from multiple players.
- The universe continues generating as the player explores.

The game has no fixed end state. The player defines the end state: a thriving city, a terraformed world, a connected solar system, a peaceful galactic community, a solitary explorer.

---

## The City as an Agent Platform

Within this vision, the original agent platform concept becomes one subsystem: the city's **administrative layer**. The city is governed by an agent platform — AI agents that manage infrastructure, economy, and citizen welfare. The player interacts with these agents as a colonist would interact with their city's administration: approving policies, dispatching resources, making strategic decisions.

The city *looks* like an agent platform (connectors, tools, events) because that is what it *is* — but it exists as a real city on a real planet in a real solar system. The abstraction becomes the physical.

---

*This vision is the north star. Every spec, every row, every task serves it.*
