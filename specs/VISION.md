# Arbora City

Found a city on a world you chose, live in it as its mayor, and build the capacity to settle another world. The streets, skyline, budgets, people and ships you encounter in person are the same places and entities you manage from the map.

## The player's story

1. **Survey.** Browse galaxies and systems from a full-screen atlas. Inspect a world's gravity, atmosphere, water, resources and hazards. Explore the spherical planet and choose where to settle. The survey recommends coastal river deltas with nearby defensible high ground, and lets the player rank alternatives by freshwater, buildable area, flood exposure, resources and travel access.
2. **Found.** Create the mayor, claim a site and approve a starter road and civic district. The site generator proposes buildable parcels and utility routes. The player can adjust the plan before committing it.
3. **Live.** Step out of city hall in first person, cross the road, enter a landmark or drive to a works site. The difference between a thriving and a struggling district should be visible from street level through traffic, services, construction and public spaces.
4. **Govern.** Balance recurring revenue against upkeep, zone housing and commerce, improve services and unlock industry. Show the cause and projected impact of each major decision. Keep municipal, personal and faction inventories distinct, with transfers recorded.
5. **Expand.** Build a spaceport and supply an expedition. Assemble a ship from parts, walk through it, pilot it to a destination, and found or supply a second settlement. Trade, diplomacy and competing priorities emerge as settlements specialize.

The campaign starts in single-player. The atlas can examine remote places at any time. Moving the avatar requires travel or an explicit relocation action. Orbit, city management, driving and first-person play use one simulation clock, one save and persistent entity IDs. Real distances determine position, speed, fuel and route length. Scheduled transfers and jump drives control elapsed play time. Map markers can be enlarged and schematic distances must be labelled when used.

City planning and planet exploration use one continuous 3D view. Scroll or pinch out from individual 3D buildings until the whole globe is in frame. Zoom back into the same city, or pan across the planet and inspect another site. The selected ground point anchors the camera as terrain and building detail adjust with distance.

On worlds with dense, moist atmospheres, the planet's bright limb gives way to blue sky, towering cloud banks and deep storm shadows as you descend. Watch a hurricane's eye and spiral rainbands from orbit, then follow the same storm down to a waterfront where wind drives rain and thunder rolls over the city. Forecasts let you plan around landfall or choose a landing window. [Planetary weather](planet/spec.md) governs the changing conditions and [the renderer](render/plan.md#planetary-sky-clouds-and-storms) carries them through the same view.

The seed generates the starting galaxy, home system, planet and city layout. A new instance of the same seed opens on the same starting geography and initial layout. Each instance then evolves from its own actions, saved state and live events.

## Play at each scale

| Scale | What the player does | What stays active |
| --- | --- | --- |
| Sector and galaxy | Compare galactic regions, discover systems, inspect long-range routes | Seeded catalog and route summaries |
| System | Read orbital positions, choose destinations, command or pilot transfers | Analytic orbits, ship and route state |
| Planet | Compare sites, inspect terrain and resources, approach landing | Globe and terrain tiles, weather summaries, settlement markers |
| Settlement | Plan roads, place buildings, zone, set taxes and check services | District accounts and supply flows, local traffic around the player |
| Street and interior | Walk, converse, drive, craft, board ships and play first-person encounters | Nearby physics, interactions and residents |

Starship interiors and building doors have real attachment points. A moving ship owns its occupants' local frames. First-person movement emphasizes input response, readable collisions and clear interaction feedback. Combat is a fictional gameplay activity in authored or generated encounters with accessibility and difficulty controls. A prototype using one encounter is sufficient to validate feel. Driving combines readable arcade handling with distinct vehicle classes, route obstacles and consistent road geometry.

## The city as a window into Arbora

A playable city runs with a seed and a save. A host may opt into an Arbora district that represents authorized platform facts as landmarks, active runs as traffic and registered agents as inhabitants. A visually recognizable building and interior belong to each public ecosystem project. The asset catalog assigns landmarks by capability or role, so engine behavior needs no project-name branches. Live forms identify the source, update age and permission state. Gameplay decisions are local game commands. Live operations use the existing source and host authorization flow, including preview and confirmation. A disconnected player retains the playable city and sees the live layer's stale or unavailable state.

## The look and interface

Use believable street widths, construction materials, signage and silhouettes, with a restrained science-fiction layer in transit, energy and lighting. Give the starter city light stucco and concrete, shaded sidewalks, oxidized metals, warm civic lighting and a distinct waterfront. Use terrain, infrastructure, building age and weather to make districts readable at a glance. Landmark identity comes from silhouette, entrance and interior purpose. City generation places reusable authored parts with enough variation to reveal different styles and ages.

The game fills the viewport. A reticle or interaction prompt appears on foot, a small instrument cluster while driving or flying, and planning tools while managing. Inspectors open on demand. Touch controls respect safe areas, avoid the aim gesture, and allow resizing and handedness. Reduced motion controls camera shake and warp effects. Captions, high-contrast HUD, remapping and keyboard navigation support the same progression.

## Build order

| Milestone | Playable proof |
| --- | --- |
| 0. Spatial foundation | A seed produces a starter system and planet. The atlas and a ground site refer to the same body and coordinate. The browser prototype proves the entry path. |
| 1. Settle a procedural planet | Survey a seeded spherical planet, compare recommendations and claim a valid site of your choice. Generate the first roads and parcels directly on the planet, place city hall, then zoom continuously from its 3D streets to the whole globe and back. Walk through the same entrance and reload the save to verify the settlement stays anchored. |
| 2. Live and govern | Drive a service trip, modify a tax or service budget, and see one district change while accounts reconcile. Add the same-state first-person interaction and encounter benchmark plus a small crafting chain. |
| 3. Reach orbit and land | Launch from the city, board and traverse a modular ship interior, approach orbit, and land at a second site with no identity discontinuity. Deliver cargo and observe it in both inventories. |
| 4. Settle a second world | Create a second settlement, establish one recurring route, run the other colony in aggregate, then visit it and verify that accounts and visible state agree. Add atlas breadth, diplomacy, larger ships and richer encounter variety as the underlying gates pass. |

The [implementation decisions](../docs/vision-reconciliation.md) resolve conflicts between branch specs and define milestone proofs. The [spec index](README.md) identifies the owning domain for each requirement.
