# Specifications

Each directory follows the [spec standard](https://github.com/Knuckles-Team/pipelines/blob/main/reference/spec-standard.md). Status is computed from the rows and the landed commits; no file records it.

| Directory | Spec ID | Owns |
|---|---|---|
| [package](package/spec.md) | `CITY-PACKAGE` | The npm package shape, the extraction from overstory and the release |
| [source](source/spec.md) | `CITY-SOURCE` | The `CitySource` contract; Arbora events drive the city |
| [mapping](mapping/spec.md) | `CITY-MAPPING` | Classes, capabilities and streams to city forms; a role for every connector |
| [kit](kit/spec.md) | `CITY-KIT` | The asset style, the headless build, the asset gates and the family catalogue |
| [traffic](traffic/spec.md) | `CITY-TRAFFIC` | Road classes, junctions, control, vehicle flow and trip planning |
| [performance](performance/spec.md) | `CITY-PERF` | The 120 frames per second budget and its techniques |
| [avatar](avatar/spec.md) | `CITY-AVATAR` | Avatar modes, walking, vehicles and input |
| [interiors](interiors/spec.md) | `CITY-INTERIORS` | The interior kit, templates, look rules and entry |
| [runtime](runtime/spec.md) | `CITY-RUNTIME` | The fixed-tick simulation worker, snapshot transport, interpolation, replay, clock and saves |
| [render](render/spec.md) | `CITY-RENDER` | The renderer backends, node materials, sky, light cycle, weather, water, night lights and photo mode |
| [control](control/spec.md) | `CITY-CONTROL` | The city as a control surface: preview, confirm and run through Arbora; missions and the alert level |
| [audio](audio/spec.md) | `CITY-AUDIO` | Spatial, synthesized city sound: beds, engines, sirens and interface cues |
| [accessibility](accessibility/spec.md) | `CITY-ACCESS` | Reduced motion, non-colour encodings, captions, screen-reader text and keyboard reach |
| [world](world/spec.md) | `CITY-WORLD` | The living city: the simulation, layout, districts, characters, economy and the 3D and 2D views |
| [universe](universe/spec.md) | `CITY-UNIVERSE` | Star systems, planets and megastructures drawn from the machines, tenants and capabilities of the ecosystem |
| [voyage](voyage/spec.md) | `CITY-VOYAGE` | Ships, gates, docking and fuel: work in flight, routes between places, admission at the door and the run budget |
| [agents](agents/spec.md) | `CITY-AGENTS` | The inhabitants are the registered agents: routines, current task, memory and speech from their real runs |
| [discovery](discovery/spec.md) | `CITY-DISCOVERY` | Exploration, mining, refining and anomalies: search, ingestion, assimilation and quarantined records |

## Game

The open-ended game. Each spec below owns one game capability; the ecosystem analogy is a layer on top of it (`CITY-UNIVERSE`, `CITY-VOYAGE`, `CITY-AGENTS`, `CITY-DISCOVERY`, `CITY-MAPPING`).

| Directory | Spec ID | Owns |
|---|---|---|
| [game-achievements](game-achievements/spec.md) | `GAME-ACHIEVEMENTS` | Achievement tracking, achievement display, and achievement rewards |
| [game-ai](game-ai/spec.md) | `GAME-AI` | Ai spec |
| [game-ai-behavior-tree](game-ai-behavior-tree/spec.md) | `GAME-AI-BEHAVIOR-TREE` | Behavior tree system, node execution, and tree composition |
| [game-ai-cover](game-ai-cover/spec.md) | `GAME-AI-COVER` | AI cover system, cover placement, and cover decision-making |
| [game-ai-decision](game-ai-decision/spec.md) | `GAME-AI-DECISION` | AI decision making, decision tree, and decision evaluation |
| [game-ai-exploration](game-ai-exploration/spec.md) | `GAME-AI-EXPLORATION` | AI city exploration, AI map discovery, and AI area coverage |
| [game-ai-mission-play](game-ai-mission-play/spec.md) | `GAME-AI-MISSION-PLAY` | AI mission participation, mission objectives completion, and mission AI behavior |
| [game-ai-perception](game-ai-perception/spec.md) | `GAME-AI-PERCEPTION` | AI vision, AI hearing, and AI perception range |
| [game-ai-speech-recognition](game-ai-speech-recognition/spec.md) | `GAME-AI-SPEECH-RECOGNITION` | Speech recognition, voice commands, and voice-to-text |
| [game-ai-teamwork](game-ai-teamwork/spec.md) | `GAME-AI-TEAMWORK` | AI team coordination, AI formation, and AI tactical calls |
| [game-ai-weapon-select](game-ai-weapon-select/spec.md) | `GAME-AI-WEAPON-SELECT` | AI weapon selection, weapon preference, and weapon switching |
| [game-animations-character](game-animations-character/spec.md) | `GAME-ANIMATIONS-CHARACTER` | Character locomotion, character actions, and character states |
| [game-animations-core](game-animations-core/spec.md) | `GAME-ANIMATIONS-CORE` | Animation system, animation states, blend trees, and animation events |
| [game-animations-weapon](game-animations-weapon/spec.md) | `GAME-ANIMATIONS-WEAPON` | Weapon idle sway, weapon draw, weapon fire, and weapon reload animations |
| [game-anticheat-behavior](game-anticheat-behavior/spec.md) | `GAME-ANTICHEAT-BEHAVIOR` | Behavior analysis, behavior thresholds, and behavior flags |
| [game-anticheat-core](game-anticheat-core/spec.md) | `GAME-ANTICHEAT-CORE` | Anti-cheat system, cheat detection, and client integrity |
| [game-anticheat-network](game-anticheat-network/spec.md) | `GAME-ANTICHEAT-NETWORK` | Network packet validation, packet rate limiting, and packet anomaly detection |
| [game-anticheat-serverside](game-anticheat-serverside/spec.md) | `GAME-ANTICHEAT-SERVER` | Server-side authority, server validation, and client verification |
| [game-audio](game-audio/spec.md) | `GAME-AUDIO` | City ambience, combat audio, and vehicle sounds |
| [game-audio-echo](game-audio-echo/spec.md) | `GAME-AUDIO-ECHO` | Echo/echo delay, echo repeats, and echo types |
| [game-audio-mixing](game-audio-mixing/spec.md) | `GAME-AUDIO-MIXING` | Audio mixing, volume envelopes, and audio ducking |
| [game-audio-mute](game-audio-mute/spec.md) | `GAME-AUDIO-MUTE` | Audio mute toggle, mute state persistence, and mute visual indicator |
| [game-audio-occlusion](game-audio-occlusion/spec.md) | `GAME-AUDIO-OCCLUSION` | Sound occlusion, sound obstruction, and audio attenuation through walls |
| [game-audio-pause](game-audio-pause/spec.md) | `GAME-AUDIO-PAUSE` | Audio pause, audio resume, and paused audio state |
| [game-audio-reverb](game-audio-reverb/spec.md) | `GAME-AUDIO-REVERB` | Reverb types, reverb parameters, and reverb zones |
| [game-audio-routing](game-audio-routing/spec.md) | `GAME-AUDIO-ROUTING` | Audio channel routing, audio ducking priority, and audio group mixing |
| [game-audio-spatialize](game-audio-spatialize/spec.md) | `GAME-AUDIO-SPATIALIZE` | 3D spatial positioning, distance attenuation, and Doppler effect |
| [game-auth](game-auth/spec.md) | `GAME-AUTH` | Player authentication, login, and session tokens |
| [game-auth-2fa](game-auth-2fa/spec.md) | `GAME-AUTH-2FA` | Two-factor authentication, recovery codes, and device trust |
| [game-auth-recovery](game-auth-recovery/spec.md) | `GAME-AUTH-RECOVERY` | Account recovery, email verification, and security alerts |
| [game-auth-security](game-auth-security/spec.md) | `GAME-AUTH-SECURITY` | Session security, brute-force protection, and anomaly detection |
| [game-auth-social](game-auth-social/spec.md) | `GAME-AUTH-SOCIAL` | OAuth integration, social login, and identity providers |
| [game-building-combine-split](game-building-combine-split/spec.md) | `GAME-BUILDING-COMBINE-SPLIT` | Piece combining into single piece and splitting into pieces |
| [game-building-copy-paste](game-building-copy-paste/spec.md) | `GAME-BUILDING-COPY-PASTE` | Piece and group copy, paste, and clone operations |
| [game-building-core](game-building-core/spec.md) | `GAME-BUILDING-CORE` | Building core system, grid placement, and snap validation |
| [game-building-interior](game-building-interior/spec.md) | `GAME-BUILDING-INTERIOR` | Interior furniture placement, decoration, and room division |
| [game-building-mirror](game-building-mirror/spec.md) | `GAME-BUILDING-MIRROR` | Piece mirroring and reflection tools |
| [game-building-painting](game-building-painting/spec.md) | `GAME-BUILDING-PAINTING` | Piece color customization, material variants, and texture application |
| [game-building-pieces-access](game-building-pieces-access/spec.md) | `GAME-BUILDING-PIECES-ACCESS` | Access pieces: stairs, ramps, ladders, elevators, and doors |
| [game-building-pieces-core](game-building-pieces-core/spec.md) | `GAME-BUILDING-PIECES-CORE` | Modular piece definitions, connection types, and piece registry |
| [game-building-pieces-floor](game-building-pieces-floor/spec.md) | `GAME-BUILDING-PIECES-FLOOR` | Floor panel pieces with support and surface types |
| [game-building-pieces-glass](game-building-pieces-glass/spec.md) | `GAME-BUILDING-PIECES-GLASS` | Transparent pieces: glass walls, windows, and skylights |
| [game-building-pieces-roof](game-building-pieces-roof/spec.md) | `GAME-BUILDING-PIECES-ROOF` | Roof panel pieces with slope and skylight variants |
| [game-building-pieces-special](game-building-pieces-special/spec.md) | `GAME-BUILDING-PIECES-SPECIAL` | Special pieces: hanger bays, landing pads, and docking ports |
| [game-building-pieces-support](game-building-pieces-support/spec.md) | `GAME-BUILDING-PIECES-SUPPORT` | Support pieces: pillars, beams, stilts, and thrusters |
| [game-building-pieces-utility-conduit](game-building-pieces-utility-conduit/spec.md) | `GAME-BUILDING-PIECES-UTILITY-CONDUIT` | Utility conduit pieces: power cables, pipes, and data lines |
| [game-building-pieces-utility-gen](game-building-pieces-utility-gen/spec.md) | `GAME-BUILDING-PIECES-UTILITY-GEN` | Utility generation pieces: solar, wind, and generator |
| [game-building-pieces-wall](game-building-pieces-wall/spec.md) | `GAME-BUILDING-PIECES-WALL` | Wall panel pieces with window and door variants |
| [game-building-rotation](game-building-rotation/spec.md) | `GAME-BUILDING-ROTATION` | Piece rotation, flipping, and resizing tools |
| [game-building-structural](game-building-structural/spec.md) | `GAME-BUILDING-STRUCTURAL` | Structural integrity validation, load-bearing chains, and collapse detection |
| [game-building-undo-redo](game-building-undo-redo/spec.md) | `GAME-BUILDING-UNDO-REDO` | Build history with unlimited undo and redo |
| [game-building-utility](game-building-utility/spec.md) | `GAME-BUILDING-UTILITY` | Power, water, air, and data utility network routing |
| [game-buildings-doors](game-buildings-doors/spec.md) | `GAME-BUILDINGS-DOORS` | Door system, door locking, door states, and door interactions |
| [game-buildings-interior-types](game-buildings-interior-types/spec.md) | `GAME-BUILDINGS-INTERIOR-TYPES` | Interior room types, room connections, and room furniture |
| [game-buildings-interiors](game-buildings-interiors/spec.md) | `GAME-BUILDINGS-INTERIORS` | Building interior rooms, room navigation, and interior interactions |
| [game-buildings-stairs](game-buildings-stairs/spec.md) | `GAME-BUILDINGS-STAIRS` | Staircase generation, elevator systems, and vertical building navigation |
| [game-camera](game-camera/spec.md) | `GAME-CAMERA` | Camera system, view modes, and camera animation |
| [game-city-construction](game-city-construction/spec.md) | `GAME-CITY-CONSTRUCTION` | Construction zones, construction vehicles, and road closures |
| [game-city-drainage](game-city-drainage/spec.md) | `GAME-CITY-DRAINAGE` | Storm drains, water drainage, and flooding |
| [game-city-parks](game-city-parks/spec.md) | `GAME-CITY-PARKS` | City parks, park objects, and park activities |
| [game-city-power](game-city-power/spec.md) | `GAME-CITY-POWER` | Power grid, power distribution, and blackout events |
| [game-city-simulation](game-city-simulation/spec.md) | `GAME-SIMULATION` | Procedural city generation and simulation |
| [game-city-streetlights](game-city-streetlights/spec.md) | `GAME-CITY-STREETLIGHTS` | Street light placement, street light types, and street light controls |
| [game-city-traffic](game-city-traffic/spec.md) | `GAME-CITY-TRAFFIC` | Traffic system, vehicle flow, and traffic patterns |
| [game-city-water-system](game-city-water-system/spec.md) | `GAME-CITY-WATER-SYSTEM` | Water bodies, river flow, and water-based activities |
| [game-cloud-storage](game-cloud-storage/spec.md) | `GAME-CLOUD-STORAGE` | Cloud save synchronization, cloud storage, and sync conflict resolution |
| [game-cloud-sync](game-cloud-sync/spec.md) | `GAME-CLOUD-SYNC` | Cloud save sync, sync triggers, and sync conflicts |
| [game-cloud-versioning](game-cloud-versioning/spec.md) | `GAME-CLOUD-VERSIONING` | Save versioning, save rollback, and save migration |
| [game-compass-bearing](game-compass-bearing/spec.md) | `GAME-COMPASS-BEARING` | Bearing indicators, bearing numbers, and heading display |
| [game-crafting-categories](game-crafting-categories/spec.md) | `GAME-CRAFTING-CATEGORIES` | Recipe categories, category organization, and category filtering |
| [game-crafting-effects](game-crafting-effects/spec.md) | `GAME-CRAFTING-EFFECTS` | Crafted item effects, effect duration, and effect stacking |
| [game-crafting-engine](game-crafting-engine/spec.md) | `GAME-CRAFTING-ENGINE` | Crafting execution, craft timers, crafting stations, and batch crafting |
| [game-crafting-recipes](game-crafting-recipes/spec.md) | `GAME-CRAFTING-RECIPES` | Recipe definitions, ingredient lists, and recipe lookup |
| [game-crafting-recipes-special](game-crafting-recipes-special/spec.md) | `GAME-CRAFTING-RECIPES-SPECIAL` | Special crafting recipes, unique recipes, and recipe discovery |
| [game-data-migration](game-data-migration/spec.md) | `GAME-DATA-MIGRATION` | Data migration between versions, schema evolution, and backward compatibility |
| [game-data-versioning](game-data-versioning/spec.md) | `GAME-DATA-VERSIONING` | Game data versioning, changelog, and rollback |
| [game-deploy-automation](game-deploy-automation/spec.md) | `GAME-DEPLOY-AUTOMATION` | One-click server deploy, container build, and deployment pipeline |
| [game-deploy-backup](game-deploy-backup/spec.md) | `GAME-DEPLOY-BACKUP` | Server backup, backup scheduling, and backup restore |
| [game-deploy-cloud](game-deploy-cloud/spec.md) | `GAME-DEPLOY-CLOUD` | Cloud provider integration, auto-scaling, and cloud resource management |
| [game-deploy-gamepanel](game-deploy-gamepanel/spec.md) | `GAME-DEPLOY-PANEL` | Game server panel, dashboard, and server monitoring UI |
| [game-deploy-logging](game-deploy-logging/spec.md) | `GAME-DEPLOY-LOGGING` | Server logging, log levels, log storage, and log search |
| [game-deploy-metrics](game-deploy-metrics/spec.md) | `GAME-DEPLOY-METRICS` | Server metrics, CPU/memory monitoring, and alert thresholds |
| [game-deploy-selfhost](game-deploy-selfhost/spec.md) | `GAME-DEPLOY-SELFHOST` | Self-hosted server deployment, Docker compose, and local server management |
| [game-deploy-templates](game-deploy-templates/spec.md) | `GAME-DEPLOY-TEMPLATES` | Server templates, preset configurations, and deployment profiles |
| [game-deploy-update](game-deploy-update/spec.md) | `GAME-DEPLOY-UPDATE` | Server auto-updates, patch management, and version distribution |
| [game-dialogue-choices](game-dialogue-choices/spec.md) | `GAME-DIALOGUE-CHOICES` | Dialogue choice types, choice conditions, and choice consequences |
| [game-dialogue-reactions](game-dialogue-reactions/spec.md) | `GAME-DIALOGUE-REACTIONS` | NPC reaction system, mood tracking, and dialogue response variation |
| [game-dialogue-trees](game-dialogue-trees/spec.md) | `GAME-DIALOGUE-TREES` | Dialogue tree structures, node management, and dialogue branching |
| [game-economy-auctions](game-economy-auctions/spec.md) | `GAME-ECONOMY-AUCTIONS` | Auction system, bid placement, auction timing, and item delivery |
| [game-economy-bank](game-economy-bank/spec.md) | `GAME-ECONOMY-BANK` | Bank account system, deposits, withdrawals, and balance display |
| [game-economy-blackmarket](game-economy-blackmarket/spec.md) | `GAME-ECONOMY-BLACKMARKET` | Black market shops, restricted items, and black market transactions |
| [game-economy-currency](game-economy-currency/spec.md) | `GAME-ECONOMY-CURRENCY` | Currency system, money, wallets, and financial transactions |
| [game-economy-loans](game-economy-loans/spec.md) | `GAME-ECONOMY-LOANS` | Loan system, loan amounts, interest rates, and repayment |
| [game-economy-market](game-economy-market/spec.md) | `GAME-ECONOMY-MARKET` | Dynamic pricing, market fluctuations, and supply and demand |
| [game-economy-rewards](game-economy-rewards/spec.md) | `GAME-ECONOMY-REWARDS` | Reward system, mission rewards, activity rewards, and reward tables |
| [game-economy-shops](game-economy-shops/spec.md) | `GAME-ECONOMY-SHOPS` | Shop system, shop inventory, shop transactions, and shop types |
| [game-economy-wealth](game-economy-wealth/spec.md) | `GAME-ECONOMY-WEALTH` | Wealth tracking, net worth calculation, and wealth display |
| [game-environment-ao](game-environment-ao/spec.md) | `GAME-ENVIRONMENT-AO` | Ambient occlusion type, ambient occlusion strength, and AO update |
| [game-environment-clock](game-environment-clock/spec.md) | `GAME-ENVIRONMENT-CLOCK` | Clock tick system, clock time advancement, and clock event triggers |
| [game-environment-debris](game-environment-debris/spec.md) | `GAME-ENVIRONMENT-DEBRIS` | Debris types, debris placement, and debris interaction |
| [game-environment-fog](game-environment-fog/spec.md) | `GAME-ENVIRONMENT-FOG` | Fog types, fog density, and fog distance |
| [game-environment-lighting](game-environment-lighting/spec.md) | `GAME-ENVIRONMENT-LIGHTING` | Day lighting, night lighting, point lights, and ambient lighting |
| [game-environment-reflections](game-environment-reflections/spec.md) | `GAME-ENVIRONMENT-REFLECTIONS` | Reflection type, reflection quality, and reflection cube maps |
| [game-environment-seasons](game-environment-seasons/spec.md) | `GAME-ENVIRONMENT-SEASONS` | Season types, seasonal transitions, and seasonal effects |
| [game-environment-shadows](game-environment-shadows/spec.md) | `GAME-ENVIRONMENT-SHADOWS` | Shadow casting, shadow softness, and shadow distance |
| [game-environment-sky](game-environment-sky/spec.md) | `GAME-ENVIRONMENT-SKY` | Skybox, sky colors, sun position, and star rendering |
| [game-environment-time-display](game-environment-time-display/spec.md) | `GAME-ENVIRONMENT-TIME-DISPLAY` | In-game clock display, clock 12/24 hour format, and clock minimap placement |
| [game-environment-time-speed](game-environment-time-speed/spec.md) | `GAME-ENVIRONMENT-TIME-SPEED` | Time of day speed, day/night ratio, and accelerated time |
| [game-environment-wind](game-environment-wind/spec.md) | `GAME-ENVIRONMENT-WIND` | Wind simulation, wind visual effects, and wind audio effects |
| [game-flee-ai](game-flee-ai/spec.md) | `GAME-FLEE-AI` | Civilian flee behavior, escape paths, and panic responses |
| [game-fps-controls](game-fps-controls/spec.md) | `GAME-FPS-CONTROLS` | WASD movement, sprint, jump, crouch, and first-person character controller |
| [game-fps-gameplay](game-fps-gameplay/spec.md) | `GAME-FPS` | First-person camera, controls, and shooting |
| [game-fps-shooting](game-fps-shooting/spec.md) | `GAME-FPS-SHOOTING` | Raycasting, weapon fire, hit detection, and ammunition |
| [game-gamemode-spectate-join](game-gamemode-spectate-join/spec.md) | `GAME-GAMEMODE-SPECTATE-JOIN` | Spectator join, spectator list, and spectator controls |
| [game-gamemode-team-swap](game-gamemode-team-swap/spec.md) | `GAME-GAMEMODE-TEAM-SWAP` | Team swapping mid-match, team rebalance, and team reassignment |
| [game-gamemode-timer](game-gamemode-timer/spec.md) | `GAME-GAMEMODE-TIMER` | Match timer, timer display, and time-based match events |
| [game-gamemode-vote-kick](game-gamemode-vote-kick/spec.md) | `GAME-GAMEMODE-VOTE-KICK` | Vote kick initiation, vote kick display, and vote kick resolution |
| [game-gamemode-vote-map](game-gamemode-vote-map/spec.md) | `GAME-GAMEMODE-VOTE-MAP` | Vote map change, map options list, and map change on vote |
| [game-gamemode-vote-time](game-gamemode-vote-time/spec.md) | `GAME-GAMEMODE-VOTE-TIME` | Vote time limit extension, vote timer display, and time limit result |
| [game-goldilocks-atmosphere](game-goldilocks-atmosphere/spec.md) | `GAME-GOLDILOCKS-ATMOSPHERE` | Assess atmosphere for habitability |
| [game-goldilocks-calc](game-goldilocks-calc/spec.md) | `GAME-GOLDILOCKS-CALC` | Goldilocks zone position and width calculation |
| [game-goldilocks-habitability](game-goldilocks-habitability/spec.md) | `GAME-GOLDILOCKS-HABITABILITY` | Planet habitability score from 0 to 1 |
| [game-goldilocks-report](game-goldilocks-report/spec.md) | `GAME-GOLDILOCKS-REPORT` | Generate habitability report for a planet |
| [game-goldilocks-water](game-goldilocks-water/spec.md) | `GAME-GOLDILOCKS-WATER` | Determine liquid water existence on planet |
| [game-hazards-fire](game-hazards-fire/spec.md) | `GAME-HAZARDS-FIRE` | Fire effects, fire spread, and fire damage |
| [game-hazards-water](game-hazards-water/spec.md) | `GAME-HAZARDS-WATER` | Drowning mechanics, water damage, and water zones |
| [game-hud-chat](game-hud-chat/spec.md) | `GAME-HUD-CHAT` | Chat display, chat input, chat channels, and chat history |
| [game-hud-chat-display](game-hud-chat-display/spec.md) | `GAME-HUD-CHAT-DISPLAY` | Chat message rendering, chat formatting, and chat log storage |
| [game-hud-compass](game-hud-compass/spec.md) | `GAME-HUD-COMPASS` | Compass display, direction markers, and compass zoom |
| [game-hud-crosshair](game-hud-crosshair/spec.md) | `GAME-HUD-CROSSHAIR` | Crosshair rendering, crosshair styles, and crosshair states |
| [game-hud-damage-indicator](game-hud-damage-indicator/spec.md) | `GAME-HUD-DAMAGE-INDICATOR` | Damage flash, directional damage indicator, and health bar update |
| [game-hud-health-bar](game-hud-health-bar/spec.md) | `GAME-HUD-HEALTH` | Health bar display, health bar animation, and health bar status |
| [game-hud-killfeed](game-hud-killfeed/spec.md) | `GAME-HUD-KILLFEED` | Kill feed display, kill feed entries, and kill feed fade |
| [game-hud-minimap](game-hud-minimap/spec.md) | `GAME-HUD-MINIMAP` | Minimap rendering, minimap icons, and minimap zoom |
| [game-hud-minimap-entities](game-hud-minimap-entities/spec.md) | `GAME-HUD-MINIMAP-ENTITIES` | Entity icons on minimap, entity type icons, and minimap zoom levels |
| [game-hud-minimap-objectives](game-hud-minimap-objectives/spec.md) | `GAME-HUD-MINIMAP-OBJECTIVES` | Objective markers, waypoint navigation, and waypoint display |
| [game-hud-minimap-rotation](game-hud-minimap-rotation/spec.md) | `GAME-HUD-MINIMAP-ROTATION` | Minimap rotation toggle, north-up mode, and heading-based rotation |
| [game-hud-notif-types](game-hud-notif-types/spec.md) | `GAME-HUD-NOTIFICATION-TYPES` | Notification types (info/warning/error), notification icons, and notification priority |
| [game-hud-notifications](game-hud-notifications/spec.md) | `GAME-HUD-NOTIFICATIONS` | Notification system, notification types, and notification display |
| [game-hud-objectives](game-hud-objectives/spec.md) | `GAME-HUD-OBJECTIVES` | Objective text display, objective progress bar, and objective icons |
| [game-hud-ping-display](game-hud-ping-display/spec.md) | `GAME-HUD-PING-DISPLAY` | Ping value display, ping color coding, and ping status icon |
| [game-hud-scoreboard](game-hud-scoreboard/spec.md) | `GAME-HUD-SCOREBOARD` | Scoreboard display, player stats on scoreboard, and scoreboard toggle |
| [game-input](game-input/spec.md) | `GAME-INPUT` | Input handling, input mapping, and input configuration |
| [game-input-gamepad](game-input-gamepad/spec.md) | `GAME-INPUT-GAMEPAD` | Gamepad support, vibration feedback, and controller configuration |
| [game-item-cooldown](game-item-cooldown/spec.md) | `GAME-ITEMS-COOLDOWN` | Item use cooldown, cooldown display, and cooldown interruption |
| [game-item-destroy](game-item-destroy/spec.md) | `GAME-ITEMS-DESTROY` | Item destruction, item destroy confirmation, and item destroy effects |
| [game-item-equip-slot](game-item-equip-slot/spec.md) | `GAME-ITEMS-EQUIP-SLOT` | Item equip slot assignment, slot switching, and slot validation |
| [game-item-search](game-item-search/spec.md) | `GAME-ITEMS-SEARCH` | Item search by name, item search by type, and item search results |
| [game-item-stack-display](game-item-stack-display/spec.md) | `GAME-ITEMS-STACK-DISPLAY` | Item stack count display, stack number positioning, and stack overflow warning |
| [game-item-trade](game-item-trade/spec.md) | `GAME-ITEMS-TRADE` | Item trade between players, trade confirmation, and trade completion |
| [game-item-use-anim](game-item-use-anim/spec.md) | `GAME-ITEMS-USE-ANIM` | Item use animation, use animation trigger, and use animation cancel |
| [game-items-ammo](game-items-ammo/spec.md) | `GAME-ITEMS-AMMO` | Ammunition types, ammo pickup, ammo consumption, and ammo types |
| [game-items-consumables](game-items-consumables/spec.md) | `GAME-ITEMS-CONSUMABLES` | Consumable types, consumable effects, and temporary buffs |
| [game-items-flashlight](game-items-flashlight/spec.md) | `GAME-ITEMS-FLASHLIGHT` | Flashlight toggle, flashlight beam, and flashlight battery |
| [game-items-health](game-items-health/spec.md) | `GAME-ITEMS-HEALTH` | Health packs, healing effects, and health regeneration |
| [game-items-keys](game-items-keys/spec.md) | `GAME-ITEMS-KEYS` | Key types, key pickup, door unlocking, and key durability |
| [game-items-maps](game-items-maps/spec.md) | `GAME-ITEMS-MAPS` | Map types, map display, map markers, and map annotations |
| [game-items-unstack](game-items-unstack/spec.md) | `GAME-ITEMS-UNSTACK` | Item stack split, unstack confirmation, and partial stack removal |
| [game-join-auth](game-join-auth/spec.md) | `GAME-JOIN-AUTH` | Join authentication, anti-abuse, rate limiting, and connection security |
| [game-join-ip](game-join-ip/spec.md) | `GAME-JOIN-IP` | Direct IP joining, port forwarding, NAT punch-through, and server list by IP |
| [game-join-lobby](game-join-lobby/spec.md) | `GAME-JOIN-LOBBY` | Lobby-based joining, lobby creation, lobby sharing, and lobby discovery |
| [game-join-quickplay](game-join-quickplay/spec.md) | `GAME-JOIN-QUICKPLAY` | Quick play, auto-join best server, and matchmaking for casual players |
| [game-join-serverlist](game-join-serverlist/spec.md) | `GAME-JOIN-SERVERLIST` | Public server list, server filtering, and server favorites |
| [game-lobby-create](game-lobby-create/spec.md) | `GAME-LOBBY-CREATE` | Lobby creation, lobby settings, and lobby parameters |
| [game-mcp-analytics](game-mcp-analytics/spec.md) | `GAME-MCP-ANALYTICS` | Mcp Analytics spec |
| [game-mcp-audio](game-mcp-audio/spec.md) | `GAME-MCP-AUDIO` | Mcp Audio spec |
| [game-mcp-core](game-mcp-core/spec.md) | `GAME-MCP-CORE` | MCP server host, tool registration, schema generation, JSON-RPC protocol |
| [game-mcp-gameplay](game-mcp-gameplay/spec.md) | `GAME-MCP-GAMEPLAY` | All FPS controls, movement, shooting, camera via MCP tools |
| [game-mcp-mission](game-mcp-mission/spec.md) | `GAME-MCP-MISSION` | Mcp Mission spec |
| [game-mcp-multiplexer](game-mcp-multiplexer/spec.md) | `GAME-MCP-MULTIPLEXER` | Tool routing, cross-tool composition, parallel execution |
| [game-mcp-npc](game-mcp-npc/spec.md) | `GAME-MCP-NPC` | Mcp Npc spec |
| [game-mcp-persistence](game-mcp-persistence/spec.md) | `GAME-MCP-PERSISTENCE` | Mcp Persistence spec |
| [game-mcp-vehicle](game-mcp-vehicle/spec.md) | `GAME-MCP-VEHICLE` | Mcp Vehicle spec |
| [game-mcp-webmcp](game-mcp-webmcp/spec.md) | `GAME-MCP-WEBMCP` | Mcp Webmcp spec |
| [game-mcp-world](game-mcp-world/spec.md) | `GAME-MCP-WORLD` | Mcp World spec |
| [game-mechanics](game-mechanics/spec.md) | `GAME-MECHANICS` | NPC behavior, wanted system, vehicle theft, and missions |
| [game-mechanics-core](game-mechanics-core/spec.md) | `GAME-MECHANICS-CORE` | Core game mechanics, game state, and game rules |
| [game-milestones](game-milestones/spec.md) | `GAME-MILESTONES` | Player milestones, seasonal challenges, and recurring objectives |
| [game-missions](game-missions/spec.md) | `GAME-MISSIONS` | Mission system, mission objectives, and mission rewards |
| [game-modding-api](game-modding-api/spec.md) | `GAME-MODDING-API` | Mod API hooks, mod scripting interface, and mod data access |
| [game-modding-loading](game-modding-loading/spec.md) | `GAME-MODDING-LOADING` | Mod file loading, mod dependency resolution, and mod load order |
| [game-modding-validation](game-modding-validation/spec.md) | `GAME-MODDING-VALIDATION` | Mod file validation, mod security check, and mod version check |
| [game-modes-arena](game-modes-arena/spec.md) | `GAME-MODES-ARENA` | Arena mode, arena layouts, and arena spawning |
| [game-modes-br](game-modes-br/spec.md) | `GAME-MODES-BATTLE-ROYALE` | Battle royale mode, shrinking zone, and last-man-standing |
| [game-modes-ctf](game-modes-ctf/spec.md) | `GAME-MODES-CTF` | Capture the flag mode, flag mechanics, and base defense |
| [game-modes-defense](game-modes-defense/spec.md) | `GAME-MODES-DEFENSE` | Defense mode, wave defense, base defense, and objective defense |
| [game-modes-ffa](game-modes-ffa/spec.md) | `GAME-MODES-FFA` | Free-for-all mode, scoring, and elimination rules |
| [game-modes-koth](game-modes-koth/spec.md) | `GAME-MODES-KING-OF-HILL` | King of the hill mode, hill capture, and hold timer |
| [game-modes-race](game-modes-race/spec.md) | `GAME-MODES-RACE` | Race mode, checkpoints, and lap timing |
| [game-modes-survival](game-modes-survival/spec.md) | `GAME-MODES-SURVIVAL` | Survival mode, wave system, and increasing difficulty |
| [game-modes-tdm](game-modes-tdm/spec.md) | `GAME-MODES-TDM` | Team deathmatch mode, team scoring, and team management |
| [game-multiplayer-spectate](game-multiplayer-spectate/spec.md) | `GAME-MULTIPLAYER-SPECTATE` | Spectate mode, spectator view, and spectator controls |
| [game-multiplayer-voting](game-multiplayer-voting/spec.md) | `GAME-MULTIPLAYER-VOTING` | Vote system, vote types, vote thresholds, and vote execution |
| [game-net-nat-punchthrough](game-net-nat-punchthrough/spec.md) | `GAME-NETWORKING-NAT-PUNCH` | NAT type detection, NAT punchthrough protocol, and NAT holepunching |
| [game-net-voice-activation](game-net-voice-activation/spec.md) | `GAME-NETWORKING-VOICE-ACT` | Voice activation types, voice activation threshold, and voice activation toggle |
| [game-networking](game-networking/spec.md) | `GAME-NETWORKING` | Core network protocol, message types, and reliable delivery |
| [game-networking-bandwidth](game-networking-bandwidth/spec.md) | `GAME-NETWORKING-BANDWIDTH` | Message compression, bandwidth throttling, and delta encoding |
| [game-networking-bandwidth-opt](game-networking-bandwidth-opt/spec.md) | `GAME-NETWORKING-BW-OPT` | Message optimization, delta compression, and bandwidth throttling |
| [game-networking-connection](game-networking-connection/spec.md) | `GAME-NETWORKING-CONNECTION` | Connection state, connection events, and connection management |
| [game-networking-lagcomp](game-networking-lagcomp/spec.md) | `GAME-NETWORKING-LAG-COMP` | Lag compensation, server-side rewind, and aim correction |
| [game-networking-latency](game-networking-latency/spec.md) | `GAME-NETWORKING-LATENCY` | Latency compensation, client prediction, and server reconciliation |
| [game-networking-nat](game-networking-nat/spec.md) | `GAME-NETWORKING-NAT` | NAT traversal, port forwarding, and peer-to-peer connection |
| [game-networking-reconnect](game-networking-reconnect/spec.md) | `GAME-NETWORKING-RECONNECT` | Reconnection logic, reconnection retry, and reconnection backoff |
| [game-networking-voice](game-networking-voice/spec.md) | `GAME-NETWORKING-VOICE` | Voice chat, push-to-talk, and voice channels |
| [game-npc](game-npc/spec.md) | `GAME-NPC` | Npc spec |
| [game-npc-alertness](game-npc-alertness/spec.md) | `GAME-NPC-ALERTNESS` | NPC alertness levels, alert state transitions, and alert behavior |
| [game-npc-call-help](game-npc-call-help/spec.md) | `GAME-NPC-CALL-HELP` | NPC call for help sound, help request targeting, and NPC reinforcement |
| [game-npc-combat-alert](game-npc-combat-alert/spec.md) | `GAME-NPC-COMBAT-ALERT` | NPC combat alert trigger, alert broadcasting, and alert response |
| [game-npc-dialogue-ambient](game-npc-dialogue-ambient/spec.md) | `GAME-NPC-DIALOGUE-AMBIENT` | Ambient NPC dialogue, background conversations, and idle chatter |
| [game-npc-dialogue-combat](game-npc-dialogue-combat/spec.md) | `GAME-NPC-DIALOGUE-COMBAT` | Combat dialogue, alert calls, and combat banter |
| [game-npc-dialogue-radio](game-npc-dialogue-radio/spec.md) | `GAME-NPC-DIALOGUE-RADIO` | Radio chatter, comms system, and radio types |
| [game-npc-emotions](game-npc-emotions/spec.md) | `GAME-NPC-EMOTIONS` | NPC emotion display, emotion animation, and emotion states |
| [game-npc-escort](game-npc-escort/spec.md) | `GAME-NPC-ESCORT` | Escort AI, escort pathfinding, and escort protection |
| [game-npc-faction](game-npc-faction/spec.md) | `GAME-NPC-FACTION` | Faction system, faction types, and faction interactions |
| [game-npc-flee](game-npc-flee/spec.md) | `GAME-NPC-FLEE` | NPC flee trigger, flee pathfinding, and flee destination |
| [game-npc-follow](game-npc-follow/spec.md) | `GAME-NPC-FOLLOW` | NPC follow command, follow distance, and follow behavior |
| [game-npc-gossip](game-npc-gossip/spec.md) | `GAME-NPC-GOSSIPS` | NPC gossip system, gossip generation, gossip distribution, and gossip effects |
| [game-npc-inventory](game-npc-inventory/spec.md) | `GAME-NPC-INVENTORY` | NPC carried items, NPC equipment, and NPC loot drops |
| [game-npc-memory](game-npc-memory/spec.md) | `GAME-NPC-MEMORY` | NPC memory system, memory storage, memory retrieval, and memory decay |
| [game-npc-name-tag](game-npc-name-tag/spec.md) | `GAME-NPC-NAME-TAG` | NPC name tag rendering, name tag distance, and name tag customization |
| [game-npc-patrol](game-npc-patrol/spec.md) | `GAME-NPC-PATROL` | Patrol routes, patrol points, and patrol behavior |
| [game-npc-reputation](game-npc-reputation/spec.md) | `GAME-NPC-REPUTATION` | NPC reputation system, trust levels, and faction reputation |
| [game-npc-routines](game-npc-routines/spec.md) | `GAME-NPC-ROUTINES` | NPC daily routines, routine scheduling, and routine variations |
| [game-npc-shopping](game-npc-shopping/spec.md) | `GAME-NPC-SHOPPING` | NPC shopping behavior, shop visits, and item purchases |
| [game-npc-sleep](game-npc-sleep/spec.md) | `GAME-NPC-SLEEP` | NPC sleep cycles, sleep locations, and rest behavior |
| [game-npc-spawn-types](game-npc-spawn-types/spec.md) | `GAME-NPC-SPAWN-TYPES` | NPC spawn types, spawn point management, and spawn rate limiting |
| [game-npc-task](game-npc-task/spec.md) | `GAME-NPC-TASKS` | NPC task assignment, task execution, and task priorities |
| [game-npc-task-types](game-npc-task-types/spec.md) | `GAME-NPC-TASK-TYPES` | Task type definitions, task assignment, and task completion tracking |
| [game-npc-trade](game-npc-trade/spec.md) | `GAME-NPC-TRADE` | NPC trading system, trade menu, trade items, and trade pricing |
| [game-npc-visibility](game-npc-visibility/spec.md) | `GAME-NPC-VISIBILITY` | NPC draw distance, LOD visibility, and visibility occlusion |
| [game-npc-work-schedule](game-npc-work-schedule/spec.md) | `GAME-NPC-SCHEDULE` | NPC work schedules, shift system, and daily routines |
| [game-pathfinding-a-star](game-pathfinding-a-star/spec.md) | `GAME-PATHFINDING-ASTAR` | A* pathfinding algorithm, heuristic function, and path smoothing |
| [game-pathfinding-navmesh](game-pathfinding-navmesh/spec.md) | `GAME-PATHFINDING-NAVMESSH` | Navmesh generation, navmesh updates, and navmesh query |
| [game-pathfinding-obstacle](game-pathfinding-obstacle/spec.md) | `GAME-PATHFINDING-OBSTACLE` | Dynamic obstacle avoidance, obstacle detection, and path recalculation |
| [game-persist-compression](game-persist-compression/spec.md) | `GAME-PERSISTENCE-COMPRESSION` | Save data compression, compression level, and decompression |
| [game-persist-encryption](game-persist-encryption/spec.md) | `GAME-PERSISTENCE-ENCRYPTION` | Save encryption, data protection, and encryption key management |
| [game-persistence](game-persistence/spec.md) | `GAME-PERSISTENCE` | Local data persistence, save/load, and data versioning |
| [game-physics-collisions](game-physics-collisions/spec.md) | `GAME-PHYSICS-COLLISIONS` | Collision detection, collision response, and collision types |
| [game-physics-destruction](game-physics-destruction/spec.md) | `GAME-PHYSICS-DESTRUCTION` | Destructible objects, object breakage, and debris |
| [game-physics-explosion](game-physics-explosion/spec.md) | `GAME-PHYSICS-EXPLOSION` | Explosion physics, blast radius, and explosion force |
| [game-physics-gravity](game-physics-gravity/spec.md) | `GAME-PHYSICS-GRAVITY` | Gravity simulation, velocity integration, and kinematic movement |
| [game-physics-particle](game-physics-particle/spec.md) | `GAME-PHYSICS-PARTICLE` | Particle physics, particle collisions, and particle behavior |
| [game-physics-ragdoll](game-physics-ragdoll/spec.md) | `GAME-PHYSICS-RAGDOLL` | Ragdoll system, joint limits, and ragdoll activation |
| [game-physics-spring](game-physics-spring/spec.md) | `GAME-PHYSICS-SPRING` | Spring physics, spring stiffness, and spring damping |
| [game-physics-water](game-physics-water/spec.md) | `GAME-PHYSICS-WATER` | Water buoyancy, water drag, and water wave simulation |
| [game-pipeline](game-pipeline/spec.md) | `GAME-PIPELINE` | Build system, CI, distribution, and asset management |
| [game-planet-atmosphere](game-planet-atmosphere/spec.md) | `GAME-PLANET-ATMOSPHERE` | Atmosphere generation with composition and pressure |
| [game-planet-biome-alpine](game-planet-biome-alpine/spec.md) | `GAME-PLANET-BIOME-ALPINE` | Alpine biome generation with flora and fauna |
| [game-planet-biome-cave](game-planet-biome-cave/spec.md) | `GAME-PLANET-BIOME-CAVE` | Cave biome generation with flora and fauna |
| [game-planet-biome-coral-reef](game-planet-biome-coral-reef/spec.md) | `GAME-PLANET-BIOME-CORAL-REEF` | Coral Reef biome generation with flora and fauna |
| [game-planet-biome-desert](game-planet-biome-desert/spec.md) | `GAME-PLANET-BIOME-DESERT` | Desert biome generation with flora and fauna |
| [game-planet-biome-grassland](game-planet-biome-grassland/spec.md) | `GAME-PLANET-BIOME-GRASSLAND` | Grassland biome generation with flora and fauna |
| [game-planet-biome-map](game-planet-biome-map/spec.md) | `GAME-PLANET-BIOME-MAP` | Biome map generation with smooth transitions between biomes |
| [game-planet-biome-orbital](game-planet-biome-orbital/spec.md) | `GAME-PLANET-BIOME-ORBITAL` | Orbital biome generation with flora and fauna |
| [game-planet-biome-polar](game-planet-biome-polar/spec.md) | `GAME-PLANET-BIOME-POLAR` | Polar biome generation with flora and fauna |
| [game-planet-biome-savanna](game-planet-biome-savanna/spec.md) | `GAME-PLANET-BIOME-SAVANNA` | Savanna biome generation with flora and fauna |
| [game-planet-biome-taiga](game-planet-biome-taiga/spec.md) | `GAME-PLANET-BIOME-TAIGA` | Taiga biome generation with flora and fauna |
| [game-planet-biome-temperate-forest](game-planet-biome-temperate-forest/spec.md) | `GAME-PLANET-BIOME-TEMPERATE-FOREST` | Temperate Forest biome generation with flora and fauna |
| [game-planet-biome-tropical-rainforest](game-planet-biome-tropical-rainforest/spec.md) | `GAME-PLANET-BIOME-TROPICAL-RAINFOREST` | Tropical Rainforest biome generation with flora and fauna |
| [game-planet-biome-tundra](game-planet-biome-tundra/spec.md) | `GAME-PLANET-BIOME-TUNDRA` | Tundra biome generation with flora and fauna |
| [game-planet-biome-underwater](game-planet-biome-underwater/spec.md) | `GAME-PLANET-BIOME-UNDERWATER` | Underwater biome generation with flora and fauna |
| [game-planet-biome-volcanic](game-planet-biome-volcanic/spec.md) | `GAME-PLANET-BIOME-VOLCANIC` | Volcanic biome generation with flora and fauna |
| [game-planet-biome-wetland](game-planet-biome-wetland/spec.md) | `GAME-PLANET-BIOME-WETLAND` | Wetland biome generation with flora and fauna |
| [game-planet-climate](game-planet-climate/spec.md) | `GAME-PLANET-CLIMATE` | Climate system with temperature, precipitation, and seasonal patterns |
| [game-planet-day-night](game-planet-day-night/spec.md) | `GAME-PLANET-DAY-NIGHT` | Day-night cycle generation with rotation and orbital periods |
| [game-planet-generation](game-planet-generation/spec.md) | `GAME-PLANET-GENERATION` | Procedural planet generation from seed with deterministic output |
| [game-planet-geolgy](game-planet-geolgy/spec.md) | `GAME-PLANET-GEOLGY` | Geological resource generation with ore distribution |
| [game-planet-hydrology](game-planet-hydrology/spec.md) | `GAME-PLANET-HYDROLOGY` | Hydrology system with rivers, lakes, and ocean coverage |
| [game-planet-moons](game-planet-moons/spec.md) | `GAME-PLANET-MOONS` | Moon system generation with orbit and tidal effects |
| [game-planet-seed](game-planet-seed/spec.md) | `GAME-PLANET-SEED` | Seed-based deterministic generation with reproducible worlds |
| [game-planet-topography](game-planet-topography/spec.md) | `GAME-PLANET-TOPOGRAPHY` | Topographic map generation with elevation data |
| [game-planet-type-arctic-world](game-planet-type-arctic-world/spec.md) | `GAME-PLANET-TYPE-ARCTIC-WORLD` | Arctic World planet type definitions with gravity, atmosphere, and resources |
| [game-planet-type-desert-world](game-planet-type-desert-world/spec.md) | `GAME-PLANET-TYPE-DESERT-WORLD` | Desert World planet type definitions with gravity, atmosphere, and resources |
| [game-planet-type-gas-giant](game-planet-type-gas-giant/spec.md) | `GAME-PLANET-TYPE-GAS-GIANT` | Gas Giant planet type definitions with gravity, atmosphere, and resources |
| [game-planet-type-ice-world](game-planet-type-ice-world/spec.md) | `GAME-PLANET-TYPE-ICE-WORLD` | Ice World planet type definitions with gravity, atmosphere, and resources |
| [game-planet-type-jungle-world](game-planet-type-jungle-world/spec.md) | `GAME-PLANET-TYPE-JUNGLE-WORLD` | Jungle World planet type definitions with gravity, atmosphere, and resources |
| [game-planet-type-lava-world](game-planet-type-lava-world/spec.md) | `GAME-PLANET-TYPE-LAVA-WORLD` | Lava World planet type definitions with gravity, atmosphere, and resources |
| [game-planet-type-ocean-world](game-planet-type-ocean-world/spec.md) | `GAME-PLANET-TYPE-OCEAN-WORLD` | Ocean World planet type definitions with gravity, atmosphere, and resources |
| [game-planet-type-rocky](game-planet-type-rocky/spec.md) | `GAME-PLANET-TYPE-ROCKY` | Rocky planet type definitions with gravity, atmosphere, and resources |
| [game-planet-type-tidal-locked](game-planet-type-tidal-locked/spec.md) | `GAME-PLANET-TYPE-TIDAL-LOCKED` | Tidally Locked planet type definitions with gravity, atmosphere, and resources |
| [game-planet-type-volcanic](game-planet-type-volcanic/spec.md) | `GAME-PLANET-TYPE-VOLCANIC` | Volcanic World planet type definitions with gravity, atmosphere, and resources |
| [game-platform](game-platform/spec.md) | `GAME-PLATFORM` | Game engine overview and build system |
| [game-player-avatar](game-player-avatar/spec.md) | `GAME-PLAYER-AVATAR` | Avatar customization, avatar parts, and avatar colors |
| [game-player-dodge](game-player-dodge/spec.md) | `GAME-PLAYER-DODGE` | Dodge roll input, dodge roll animation, and dodge roll cooldown |
| [game-player-equipment](game-player-equipment/spec.md) | `GAME-PLAYER-EQUIPMENT` | Equipment slots, loadout management, and equipment presets |
| [game-player-gamertag](game-player-gamertag/spec.md) | `GAME-PLAYER-GAMERTAG` | Player name uniqueness, name generation, and display formatting |
| [game-player-health-regen](game-player-health-regen/spec.md) | `GAME-PLAYER-HEALTH-REGEN` | Health regeneration over time, health regen rate, and health regen trigger |
| [game-player-inventory](game-player-inventory/spec.md) | `GAME-PLAYER-INVENTORY` | Player inventory system, item storage, and equipment management |
| [game-player-profiles](game-player-profiles/spec.md) | `GAME-PLAYER-PROFILES` | Player profiles, avatars, and profile customization |
| [game-player-stamina](game-player-stamina/spec.md) | `GAME-PLAYER-STAMINA` | Stamina system, stamina depletion, and stamina regeneration |
| [game-player-stats](game-player-stats/spec.md) | `GAME-PLAYER-STATS` | Player statistics tracking, game metrics, and career summary |
| [game-player-stats-combat](game-player-stats-combat/spec.md) | `GAME-PLAYER-STATS-COMBAT` | Combat stats, kill count, death count, and K/D ratio |
| [game-player-stats-exploration](game-player-stats-exploration/spec.md) | `GAME-PLAYER-STATS-EXPLORATION` | Distance traveled, areas explored, and map coverage |
| [game-progression](game-progression/spec.md) | `GAME-PROGRESSION` | Player progression, experience points, and level system |
| [game-progression-daily](game-progression-daily/spec.md) | `GAME-PROGRESSION-DAILY` | Daily challenges, daily login rewards, and daily reset |
| [game-progression-level-up](game-progression-level-up/spec.md) | `GAME-PROGRESSION-LEVELUP` | Level-up rewards, level-up bonuses, and level-up effects |
| [game-progression-milestone](game-progression-milestone/spec.md) | `GAME-PROGRESSION-MILESTONE` | Milestone tracking, milestone rewards, and milestone display |
| [game-progression-rank-display](game-progression-rank-display/spec.md) | `GAME-PROGRESSION-RANK-DISPLAY` | Rank badge rendering, rank progress bar, and rank name display |
| [game-progression-seasonal](game-progression-seasonal/spec.md) | `GAME-PROGRESSION-SEASONAL` | Seasonal events, seasonal content, and seasonal progression |
| [game-progression-xp-display](game-progression-xp-display/spec.md) | `GAME-PROGRESSION-XP-DISPLAY` | XP bar display, XP notifications, and XP level-up effects |
| [game-progression-xp-req](game-progression-xp-req/spec.md) | `GAME-PROGRESSION-XP-REQ` | XP requirement per level, XP scaling, and XP bonus multipliers |
| [game-rank-tiers](game-rank-tiers/spec.md) | `GAME-RANK-TIERS` | Ranked tiers, division placement, and tier advancement |
| [game-rendering-anti-alias](game-rendering-anti-alias/spec.md) | `GAME-RENDERING-AA` | Anti-aliasing type, anti-aliasing strength, and AA performance impact |
| [game-rendering-bloom](game-rendering-bloom/spec.md) | `GAME-RENDERING-BLOOM` | Bloom intensity, bloom threshold, and bloom color |
| [game-rendering-color-grade](game-rendering-color-grade/spec.md) | `GAME-RENDERING-COLOR` | Color grading LUT, color grade intensity, and scene color adjustment |
| [game-rendering-depth-focus](game-rendering-depth-focus/spec.md) | `GAME-RENDERING-DOF` | Depth of field blur, focal distance, and aperture setting |
| [game-rendering-fx](game-rendering-fx/spec.md) | `GAME-RENDERING-FX` | Bloom, motion blur, depth of field, and screen effects |
| [game-rendering-lod](game-rendering-lod/spec.md) | `GAME-RENDERING-LOD` | Level of detail, LOD switching, and LOD distances |
| [game-rendering-motion-blur](game-rendering-motion-blur/spec.md) | `GAME-RENDERING-MOTIONBLUR` | Motion blur intensity, motion blur areas, and motion blur quality |
| [game-rendering-particles](game-rendering-particles/spec.md) | `GAME-RENDERING-PARTICLES` | Particle systems, particle effects, and particle rendering |
| [game-rendering-post-pipeline](game-rendering-post-pipeline/spec.md) | `GAME-RENDERING-POSTPIPELINE` | Post-processing pipeline order, pipeline effects, and pipeline control |
| [game-rendering-shadows](game-rendering-shadows/spec.md) | `GAME-RENDERING-SHADOWS` | Shadow maps, shadow cascades, and shadow filtering |
| [game-rendering-tone](game-rendering-tone/spec.md) | `GAME-RENDERING-TONE` | Tone mapping type, exposure adjustment, and HDR rendering |
| [game-rendering-vignette](game-rendering-vignette/spec.md) | `GAME-RENDERING-VIGNETTE` | Vignette intensity, vignette color, and vignette style |
| [game-save-autobackup](game-save-autobackup/spec.md) | `GAME-SAVE-AUTOBACKUP` | Automatic backup, backup frequency, and backup retention |
| [game-save-checkpoints](game-save-checkpoints/spec.md) | `GAME-SAVE-CHECKPOINTS` | Checkpoint system, checkpoint creation, checkpoint loading, and checkpoint markers |
| [game-save-conflicts](game-save-conflicts/spec.md) | `GAME-SAVE-CONFLICTS` | Save conflict detection, conflict resolution, and conflict logging |
| [game-save-load](game-save-load/spec.md) | `GAME-SAVE-LOAD` | Save slots, save versioning, load saving, and load verification |
| [game-save-version-check](game-save-version-check/spec.md) | `GAME-SAVE-VERSION-CHECK` | Save file version detection, version mismatch handling, and version upgrade |
| [game-scale-ai-players](game-scale-ai-players/spec.md) | `GAME-SCALE-AI-PLAYERS` | AI player simulation, AI behavior trees, and AI server resource management |
| [game-scale-architecture](game-scale-architecture/spec.md) | `GAME-SCALE-ARCHITECTURE` | 1024-player server mesh, sharding, and distributed game state |
| [game-scale-human-players](game-scale-human-players/spec.md) | `GAME-SCALE-HUMAN-PLAYERS` | Human player connection, 512-player concurrency, and human player lifecycle |
| [game-scale-message-bus](game-scale-message-bus/spec.md) | `GAME-SCALE-BUS` | Inter-server message bus, event routing, and state synchronization |
| [game-scale-monitoring](game-scale-monitoring/spec.md) | `GAME-SCALE-MONITORING` | Mesh health monitoring, performance dashboards, and automated scaling triggers |
| [game-server-admin-commands](game-server-admin-commands/spec.md) | `GAME-SERVER-ADMIN-CMDS` | Admin commands, admin permissions, and admin toolset |
| [game-server-browsing](game-server-browsing/spec.md) | `GAME-SERVER-BROWSING` | Server browsing, server list, and server discovery |
| [game-server-config](game-server-config/spec.md) | `GAME-SERVER-CONFIG` | Server configuration, config loading, and config validation |
| [game-server-creation](game-server-creation/spec.md) | `GAME-SERVER-CREATION` | Server creation wizard, templates, and presets |
| [game-server-hosting](game-server-hosting/spec.md) | `GAME-SERVER-HOSTING` | Server hosting, dedicated servers, and hosting configuration |
| [game-server-management](game-server-management/spec.md) | `GAME-SERVER-MANAGEMENT` | Server management, control panel, and administrative tools |
| [game-server-motd](game-server-motd/spec.md) | `GAME-SERVER-MOTD` | Message of the day display, MOTD persistence, and MOTB daily rotation |
| [game-server-playerlimit](game-server-playerlimit/spec.md) | `GAME-SERVER-PLAYERLIMIT` | Player limit enforcement, queue management, and full server notification |
| [game-server-restart](game-server-restart/spec.md) | `GAME-SERVER-RESTART` | Server restart command, restart countdown, and restart state save |
| [game-server-rules](game-server-rules/spec.md) | `GAME-SERVER-RULES` | Game rules, rule enforcement, and rule customization |
| [game-server-scheduling](game-server-scheduling/spec.md) | `GAME-SERVER-SCHEDULING` | Server scheduling, recurring events, and automatic maintenance |
| [game-serverlist-favorites](game-serverlist-favorites/spec.md) | `GAME-SERVERLIST-FAVORITES` | Favorite servers, favorite management, and favorites display |
| [game-serverlist-filters](game-serverlist-filters/spec.md) | `GAME-SERVERLIST-FILTERS` | Server filtering, search, and filter presets |
| [game-serverlist-sort](game-serverlist-sort/spec.md) | `GAME-SERVERLIST-SORT` | Server sorting, sort options, and default sort |
| [game-settings-audio](game-settings-audio/spec.md) | `GAME-SETTINGS-AUDIO` | Volume sliders, audio channels, and audio presets |
| [game-settings-input](game-settings-input/spec.md) | `GAME-SETTINGS-INPUT` | Key bindings, mouse sensitivity, and input configuration |
| [game-settings-video](game-settings-video/spec.md) | `GAME-SETTINGS-VIDEO` | Graphics quality, resolution, and video options |
| [game-sound-environmental](game-sound-environmental/spec.md) | `GAME-SOUND-ENVIRONMENTAL` | Environmental sounds, ambient loops, and random ambient events |
| [game-sound-footsteps](game-sound-footsteps/spec.md) | `GAME-SOUND-FOOTSTEPS` | Footstep sounds, surface-specific footstep sounds, and footstep volume |
| [game-sound-hitsound](game-sound-hitsound/spec.md) | `GAME-SOUND-HITSOUND` | Hit marker sounds, hit marker vibrations, and hit marker flash |
| [game-sound-impacts](game-sound-impacts/spec.md) | `GAME-SOUND-IMPACTS` | Impact sounds, surface-specific sounds, and impact volume |
| [game-sound-music](game-sound-music/spec.md) | `GAME-SOUND-MUSIC` | Music tracks, music transitions, dynamic music, and music mixing |
| [game-sound-spatial](game-sound-spatial/spec.md) | `GAME-SOUND-SPATIAL` | 3D positional audio, sound attenuation, and listener orientation |
| [game-sound-vehicle](game-sound-vehicle/spec.md) | `GAME-SOUND-VEHICLE` | Vehicle engine sounds, tire sounds, and vehicle impact sounds |
| [game-space-combat-boarding](game-space-combat-boarding/spec.md) | `GAME-SPACE-COMBAT-BOARDING` | Ship boarding mechanics for capturing enemy vessels |
| [game-space-combat-core](game-space-combat-core/spec.md) | `GAME-SPACE-COMBAT-CORE` | Core space combat with ship-to-ship tactics and targeting |
| [game-space-combat-defense](game-space-combat-defense/spec.md) | `GAME-SPACE-COMBAT-DEFENSE` | Space defense with shields, armor, ECM, and evasive maneuvers |
| [game-space-combat-fleet](game-space-combat-fleet/spec.md) | `GAME-SPACE-COMBAT-FLEET` | Fleet combat with coordinated attacks and command systems |
| [game-space-combat-weapons](game-space-combat-weapons/spec.md) | `GAME-SPACE-COMBAT-WEAPONS` | Space weapons with lasers, missiles, railguns, and point defense |
| [game-space-docking](game-space-docking/spec.md) | `GAME-SPACE-DOCKING` | Space station docking with velocity matching and alignment |
| [game-space-drone](game-space-drone/spec.md) | `GAME-SPACE-DRONE` | Unmanned drones with mining, construction, and combat capabilities |
| [game-space-eva](game-space-eva/spec.md) | `GAME-SPACE-EVA` | EVA space suit with mobility, life support, and jetpack |
| [game-space-exploration-anomalies](game-space-exploration-anomalies/spec.md) | `GAME-SPACE-EXPLORATION-ANOMALIES` | Mysterious anomalies, ancient ruins, and signal sources |
| [game-space-exploration-core](game-space-exploration-core/spec.md) | `GAME-SPACE-EXPLORATION-CORE` | Core space exploration with discovery, mapping, and cataloging |
| [game-space-exploration-discovery](game-space-exploration-discovery/spec.md) | `GAME-SPACE-EXPLORATION-DISCOVERY` | Discovery of new planets, asteroids, and anomalies |
| [game-space-exploration-mapping](game-space-exploration-mapping/spec.md) | `GAME-SPACE-EXPLORATION-MAPPING` | Mapping of routes, hazards, and resource nodes |
| [game-space-exploration-survey](game-space-exploration-survey/spec.md) | `GAME-SPACE-EXPLORATION-SURVEY` | Surveying planets for habitability and resources |
| [game-space-ftl](game-space-ftl/spec.md) | `GAME-SPACE-FTL` | Faster-than-light travel with warp drives, jump gates, and wormholes |
| [game-space-fuel](game-space-fuel/spec.md) | `GAME-SPACE-FUEL` | Fuel management with consumption, refueling, and alternative fuels |
| [game-space-landing](game-space-landing/spec.md) | `GAME-SPACE-LANDING` | Orbit to surface landing with atmosphere re-entry and precision landing |
| [game-space-launch](game-space-launch/spec.md) | `GAME-SPACE-LAUNCH` | Surface to orbit launch with fuel requirements and trajectories |
| [game-space-mining-asteroid](game-space-mining-asteroid/spec.md) | `GAME-SPACE-MINING-ASTEROID` | Asteroid mining with type determination, yield, and extraction |
| [game-space-mining-core](game-space-mining-core/spec.md) | `GAME-SPACE-MINING-CORE` | Core space mining system with asteroid and planetary mining |
| [game-space-mining-planetary](game-space-mining-planetary/spec.md) | `GAME-SPACE-MINING-PLANETARY` | Planetary underground mining with shaft, tunnel, and collapse |
| [game-space-mining-refining](game-space-mining-refining/spec.md) | `GAME-SPACE-MINING-REFINING` | Resource refining from raw ore to ingots and components |
| [game-space-mining-risks](game-space-mining-risks/spec.md) | `GAME-SPACE-MINING-RISKS` | Mining with risk of collision, radiation, equipment failure, and pirates |
| [game-space-mining-transport](game-space-mining-transport/spec.md) | `GAME-SPACE-MINING-TRANSPORT` | Resource transport from mine to market with haul routes |
| [game-space-orbital-mechanics](game-space-orbital-mechanics/spec.md) | `GAME-SPACE-ORBITAL-MECHANICS` | Orbital transfer with Hohmann, gravity assists, and orbital maneuvers |
| [game-space-rover](game-space-rover/spec.md) | `GAME-SPACE-ROVER` | Surface rover with mobility, mining equipment, and habitat modules |
| [game-space-vehicle-capital-ship](game-space-vehicle-capital-ship/spec.md) | `GAME-SPACE-VEHICLE-CAPITAL-SHIP` | Capital Ship spacecraft with 1000-10000 tons mass, High speed, 100-500 cargo, 100-500 crew |
| [game-space-vehicle-colony-ship](game-space-vehicle-colony-ship/spec.md) | `GAME-SPACE-VEHICLE-COLONY-SHIP` | Colony Ship spacecraft with 500-5000 tons mass, Medium speed, 1000+ cargo, 50-200 crew |
| [game-space-vehicle-core](game-space-vehicle-core/spec.md) | `GAME-SPACE-VEHICLE-CORE` | Core spacecraft system with classes, stats, and management |
| [game-space-vehicle-courier](game-space-vehicle-courier/spec.md) | `GAME-SPACE-VEHICLE-COURIER` | Courier spacecraft with 5-20 tons mass, Medium speed, 20-50 cargo, 2-4 crew |
| [game-space-vehicle-crusher](game-space-vehicle-crusher/spec.md) | `GAME-SPACE-VEHICLE-CRUSHER` | Crusher spacecraft with 100-1000 tons mass, Low speed, 200-2000 cargo, 5-20 crew |
| [game-space-vehicle-freighter](game-space-vehicle-freighter/spec.md) | `GAME-SPACE-VEHICLE-FREIGHTER` | Freighter spacecraft with 20-200 tons mass, Medium speed, 50-500 cargo, 4-10 crew |
| [game-space-vehicle-skiff](game-space-vehicle-skiff/spec.md) | `GAME-SPACE-VEHICLE-SKIFF` | Skiff spacecraft with 1-5 tons mass, Low speed, 5-20 cargo, 1-2 crew |
| [game-space-vehicle-warship](game-space-vehicle-warship/spec.md) | `GAME-SPACE-VEHICLE-WARSHIP` | Warship spacecraft with 50-500 tons mass, High speed, 10-50 cargo, 5-20 crew |
| [game-star-generation](game-star-generation/spec.md) | `GAME-STAR-GENERATION` | Procedural star system generation with random star placement |
| [game-star-system-asteroid-belts](game-star-system-asteroid-belts/spec.md) | `GAME-STAR-SYSTEM-ASTEROID-BELTS` | Asteroid belt generation with density, composition, and location |
| [game-star-system-kuiper-belt](game-star-system-kuiper-belt/spec.md) | `GAME-STAR-SYSTEM-KUIPER-BELT` | Kuiper belt generation with ice bodies and comets |
| [game-star-system-orbit](game-star-system-orbit/spec.md) | `GAME-STAR-SYSTEM-ORBIT` | Orbital mechanics with distance, period, eccentricity, and inclination |
| [game-star-system-planets](game-star-system-planets/spec.md) | `GAME-STAR-SYSTEM-PLANETS` | Procedural planet placement within star system orbits |
| [game-star-type-a](game-star-type-a/spec.md) | `GAME-STAR-TYPE-A` | A-type star with color White, temperature 7500-10000K, Medium lifespan |
| [game-star-type-b](game-star-type-b/spec.md) | `GAME-STAR-TYPE-B` | B-type star with color Blue-white, temperature 10000-30000K, Medium lifespan |
| [game-star-type-f](game-star-type-f/spec.md) | `GAME-STAR-TYPE-F` | F-type star with color Yellow-white, temperature 6000-7500K, Long lifespan |
| [game-star-type-g](game-star-type-g/spec.md) | `GAME-STAR-TYPE-G` | G-type star with color Yellow (Sun-like), temperature 5200-6000K, Very long lifespan |
| [game-star-type-k](game-star-type-k/spec.md) | `GAME-STAR-TYPE-K` | K-type star with color Orange, temperature 3700-5200K, Very long lifespan |
| [game-star-type-m](game-star-type-m/spec.md) | `GAME-STAR-TYPE-M` | M-type star with color Red dwarf, temperature 2400-3700K, Extremely long lifespan |
| [game-star-type-o](game-star-type-o/spec.md) | `GAME-STAR-TYPE-O` | O-type star with color Blue, temperature 30000-50000K, Short lifespan |
| [game-telemetry-activity](game-telemetry-activity/spec.md) | `GAME-TELEMETRY-ACTIVITY` | Player activity tracking, activity events, and activity aggregation |
| [game-telemetry-core](game-telemetry-core/spec.md) | `GAME-TELEMETRY-CORE` | Telemetry collection, metrics gathering, and performance monitoring |
| [game-telemetry-performance](game-telemetry-performance/spec.md) | `GAME-TELEMETRY-PROFILING` | FPS tracking, frame time tracking, and memory usage tracking |
| [game-trophies](game-trophies/spec.md) | `GAME-TROPHIES` | Trophy system, trophy display, and trophy syncing across platforms |
| [game-tutorial-core](game-tutorial-core/spec.md) | `GAME-TUTORIAL-CORE` | Tutorial system, tutorial steps, and tutorial progression |
| [game-tutorial-flow](game-tutorial-flow/spec.md) | `GAME-TUTORIAL-FLOW` | Tutorial sequence flow, tutorial step progression, and tutorial branching |
| [game-tutorial-movement](game-tutorial-movement/spec.md) | `GAME-TUTORIAL-MOVEMENT` | Movement tutorial, camera controls, and interaction tutorial |
| [game-tutorial-skip](game-tutorial-skip/spec.md) | `GAME-TUTORIAL-SKIP` | Tutorial skip option, tutorial skip persistence, and tutorial restart |
| [game-ui](game-ui/spec.md) | `GAME-UI` | HUD, menus, settings, and wanted stars |
| [game-ui-death-screen](game-ui-death-screen/spec.md) | `GAME-UI-DEATH` | Death screen, death display, respawn options, and death stats |
| [game-ui-loading](game-ui-loading/spec.md) | `GAME-UI-LOADING` | Loading screen, loading progress, loading tips, and loading transitions |
| [game-ui-main-menu](game-ui-main-menu/spec.md) | `GAME-UI-MAIN-MENU` | Main menu UI, menu navigation, menu transitions, and menu buttons |
| [game-ui-notification](game-ui-notification/spec.md) | `GAME-UI-NOTIFICATION` | Notification types, notification display, and notification dismissal |
| [game-ui-pause-menu](game-ui-pause-menu/spec.md) | `GAME-UI-PAUSE-MENU` | Pause menu, pause navigation, resume, and quit from pause |
| [game-ui-settings-audio](game-ui-settings-audio/spec.md) | `GAME-UI-SETTINGS-AUDIO` | Master volume, music volume, SFX volume, and audio balance |
| [game-ui-settings-menu](game-ui-settings-menu/spec.md) | `GAME-UI-SETTINGS-MENU` | Settings menu, settings navigation, settings save, and settings restore |
| [game-ui-settings-video](game-ui-settings-video/spec.md) | `GAME-UI-SETTINGS-VIDEO` | Video settings, graphics options, and resolution selection |
| [game-ui-victory](game-ui-victory/spec.md) | `GAME-UI-VICTORY` | Victory screen, match results, and victory statistics |
| [game-universe-eco-arbitrage](game-universe-eco-arbitrage/spec.md) | `GAME-UNIVERSE-ECO-ARBITRAGE` | Price arbitrage between systems with risk and profit calculation |
| [game-universe-eco-core](game-universe-eco-core/spec.md) | `GAME-UNIVERSE-ECO-CORE` | Multi-system economy with trade routes, markets, and arbitrage |
| [game-universe-eco-market](game-universe-eco-market/spec.md) | `GAME-UNIVERSE-ECO-MARKET` | Market price simulation with supply, demand, and fluctuation |
| [game-universe-eco-specialization](game-universe-eco-specialization/spec.md) | `GAME-UNIVERSE-ECO-SPECIALIZATION` | Player specialization: miner, manufacturer, trader, or protector |
| [game-universe-eco-traderoute](game-universe-eco-traderoute/spec.md) | `GAME-UNIVERSE-ECO-TRADEROUTE` | Player-discovered trade routes with safety, distance, and profit |
| [game-universe-events-core](game-universe-events-core/spec.md) | `GAME-UNIVERSE-EVENTS-CORE` | World events: economic crashes, pirate attacks, natural disasters across systems |
| [game-universe-events-economic](game-universe-events-economic/spec.md) | `GAME-UNIVERSE-EVENTS-ECONOMIC` | Economic crashes, booms, and market fluctuations across systems |
| [game-universe-events-festival](game-universe-events-festival/spec.md) | `GAME-UNIVERSE-EVENTS-FESTIVAL` | In-game festivals, celebrations, and cultural events across systems |
| [game-universe-events-natural](game-universe-events-natural/spec.md) | `GAME-UNIVERSE-EVENTS-NATURAL` | Natural disasters: asteroid impacts, solar flares, cosmic events |
| [game-universe-events-pirate](game-universe-events-pirate/spec.md) | `GAME-UNIVERSE-EVENTS-PIRATE` | Pirate attacks, raids, and security incidents across trade routes |
| [game-universe-exploration-core](game-universe-exploration-core/spec.md) | `GAME-UNIVERSE-EXPLORATION-CORE` | Multi-system exploration with discovery, mapping, and cataloging |
| [game-universe-exploration-discovery](game-universe-exploration-discovery/spec.md) | `GAME-UNIVERSE-EXPLORATION-DISCOVERY` | Discovery of new planets, asteroid belts, and space stations in new systems |
| [game-universe-ftl-drive](game-universe-ftl-drive/spec.md) | `GAME-UNIVERSE-FTL-DRIVE` | Ship-based FTL with fuel cost, travel time, and navigation |
| [game-universe-jump-gate](game-universe-jump-gate/spec.md) | `GAME-UNIVERSE-JUMP-GATE` | Player-built jump gates with placement and maintenance |
| [game-universe-mega-colony](game-universe-mega-colony/spec.md) | `GAME-UNIVERSE-MEGA-COLONY` | Self-sustaining space colony with 1000+ inhabitants |
| [game-universe-mega-dyson-ring](game-universe-mega-dyson-ring/spec.md) | `GAME-UNIVERSE-MEGA-DYSON-RING` | Dyson ring around star for solar energy collection |
| [game-universe-mega-orbital-elevator](game-universe-mega-orbital-elevator/spec.md) | `GAME-UNIVERSE-MEGA-ORBITAL-ELEVATOR` | Orbital elevator from planetary surface to orbit with mass driver |
| [game-universe-mega-shipyard](game-universe-mega-shipyard/spec.md) | `GAME-UNIVERSE-MEGA-SHIPYARD` | Space shipyard for construction and repair of spacecraft |
| [game-universe-news-celebrity](game-universe-news-celebrity/spec.md) | `GAME-UNIVERSE-NEWS-CELEBRITY` | Celebrity news: famous player actions, achievements, and notoriety |
| [game-universe-news-core](game-universe-news-core/spec.md) | `GAME-UNIVERSE-NEWS-CORE` | In-game news media reporting on player actions and NPC events |
| [game-universe-news-political](game-universe-news-political/spec.md) | `GAME-UNIVERSE-NEWS-POLITICAL` | Political news: elections, scandals, corruption, and government events |
| [game-universe-news-sports](game-universe-news-sports/spec.md) | `GAME-UNIVERSE-NEWS-SPORTS` | Sports news: races, competitions, and player tournaments |
| [game-universe-system-core](game-universe-system-core/spec.md) | `GAME-UNIVERSE-SYSTEM-CORE` | Core universe system with multiple star systems and connections |
| [game-universe-warp-gate](game-universe-warp-gate/spec.md) | `GAME-UNIVERSE-WARP-GATE` | Fixed warp gate connections between specific star systems |
| [game-universe-wormhole](game-universe-wormhole/spec.md) | `GAME-UNIVERSE-WORMHOLE` | Natural wormholes connecting systems with random placement |
| [game-vehicle-crash](game-vehicle-crash/spec.md) | `GAME-VEHICLE-CRASH` | Vehicle crash impact, crash damage calculation, and crash sound |
| [game-vehicle-customize](game-vehicle-customize/spec.md) | `GAME-VEHICLE-CUSTOMIZE` | Vehicle paint colors, vehicle decals, and vehicle accessories |
| [game-vehicle-damage](game-vehicle-damage/spec.md) | `GAME-VEHICLE-DAMAGE` | Vehicle damage system, damage visualization, and vehicle damage effects |
| [game-vehicle-doors](game-vehicle-doors/spec.md) | `GAME-VEHICLE-DOORS` | Vehicle door open/close, door state tracking, and door collision |
| [game-vehicle-engine](game-vehicle-engine/spec.md) | `GAME-VEHICLE-ENGINE` | Engine damage, engine power reduction, and engine failure |
| [game-vehicle-flip](game-vehicle-flip/spec.md) | `GAME-VEHICLE-FLIP` | Vehicle flip detection, flip recovery, and flip damage |
| [game-vehicle-fuel](game-vehicle-fuel/spec.md) | `GAME-VEHICLE-FUEL` | Fuel system, fuel consumption, and fuel stations |
| [game-vehicle-horn](game-vehicle-horn/spec.md) | `GAME-VEHICLE-HORN` | Vehicle horn sound, horn activation, and horn duration |
| [game-vehicle-hotwire](game-vehicle-hotwire/spec.md) | `GAME-VEHICLE-HOTWIRE` | Hotwire mechanic, hotwire success, and hotwire tools |
| [game-vehicle-interior](game-vehicle-interior/spec.md) | `GAME-VEHICLE-INTERIOR` | Vehicle interior rendering, interior camera, and interior interaction |
| [game-vehicle-lights](game-vehicle-lights/spec.md) | `GAME-VEHICLE-LIGHTS` | Vehicle headlights, taillights, brake lights, and indicator lights |
| [game-vehicle-radio](game-vehicle-radio/spec.md) | `GAME-VEHICLE-RADIO` | Vehicle radio, radio channels, and radio comms |
| [game-vehicle-repair](game-vehicle-repair/spec.md) | `GAME-VEHICLE-REPAIR` | Vehicle repair, repair costs, and repair garages |
| [game-vehicle-theft](game-vehicle-theft/spec.md) | `GAME-VEHICLE-THEFT` | Vehicle entry, driving, and vehicle theft mechanics |
| [game-vehicle-theft-detailed](game-vehicle-theft-detailed/spec.md) | `GAME-VEHICLE-THEFT-DETAIL` | Vehicle theft animation, theft success chance, and theft detection |
| [game-vehicle-trunk](game-vehicle-trunk/spec.md) | `GAME-VEHICLE-TRUNK` | Vehicle trunk open/close, trunk storage, and trunk item access |
| [game-vehicles-boats](game-vehicles-boats/spec.md) | `GAME-VEHICLES-BOATS` | Boat types, water physics, and boat controls |
| [game-vehicles-cars](game-vehicles-cars/spec.md) | `GAME-VEHICLES-CARS` | Car types, car physics, and car handling |
| [game-vehicles-emergency](game-vehicles-emergency/spec.md) | `GAME-VEHICLES-EMERGENCY` | Emergency vehicle types, siren sounds, and emergency response |
| [game-vehicles-helicopters](game-vehicles-helicopters/spec.md) | `GAME-VEHICLES-HELI` | Helicopter types, flight physics, and helicopter weapons |
| [game-vehicles-motorcycles](game-vehicles-motorcycles/spec.md) | `GAME-VEHICLES-MOTO` | Motorcycle types, lean physics, and motorcycle stunts |
| [game-wanted-law-enforcement](game-wanted-law-enforcement/spec.md) | `GAME-WANTED-LAW-ENFORCEMENT` | Law enforcement response, law enforcement types, and law enforcement coordination |
| [game-wanted-levels](game-wanted-levels/spec.md) | `GAME-WANTED-LEVELS` | Wanted level system, wanted star display, and law enforcement response |
| [game-wanted-levels-detail](game-wanted-levels-detail/spec.md) | `GAME-WANTED-LEVELS-DETAIL` | Wanted level display, wanted level effects, and wanted level decay |
| [game-wanted-police-response](game-wanted-police-response/spec.md) | `GAME-WANTED-POLICE-RESPONSE` | Police barricades, SWAT deployment, and helicopter pursuit |
| [game-weapon-magazine](game-weapon-magazine/spec.md) | `GAME-WEAPONS-MAGAZINE` | Magazine management, ammo types per weapon, and magazine tracking |
| [game-weapons-attachments](game-weapons-attachments/spec.md) | `GAME-WEAPONS-ATTACHMENTS` | Weapon attachment system, attachment types, and attachment compatibility |
| [game-weapons-ballistics](game-weapons-ballistics/spec.md) | `GAME-WEAPONS-BALLISTICS` | Bullet physics, hit detection, damage falloff, and penetration |
| [game-weapons-bows](game-weapons-bows/spec.md) | `GAME-WEAPONS-BOWS` | Bow types, arrow physics, and bow attack types |
| [game-weapons-breakage](game-weapons-breakage/spec.md) | `GAME-WEAPONS-BREAKAGE` | Weapon breakage on zero durability, weapon replacement, and weapon repair |
| [game-weapons-bullets](game-weapons-bullets/spec.md) | `GAME-WEAPONS-BULLETS` | Bullet types, bullet materials, and bullet effects |
| [game-weapons-combo](game-weapons-combo/spec.md) | `GAME-WEAPONS-COMBO` | Combo counter, combo window, and combo bonus |
| [game-weapons-damage](game-weapons-damage/spec.md) | `GAME-WEAPONS-DAMAGE` | Damage system, health, armor, hit zones, and death |
| [game-weapons-durability](game-weapons-durability/spec.md) | `GAME-WEAPONS-DURABILITY` | Weapon durability tracking, durability decrease, and durability display |
| [game-weapons-empty-click](game-weapons-empty-click/spec.md) | `GAME-WEAPONS-EMPTY-CLICK` | Empty magazine click sound, click sound playback, and click prevention |
| [game-weapons-explosives](game-weapons-explosives/spec.md) | `GAME-WEAPONS-EXPLOSIVES` | Grenades, rocket launchers, and explosive weapon types |
| [game-weapons-firemode](game-weapons-firemode/spec.md) | `GAME-WEAPONS-FIREMODE` | Fire mode selection, fire mode cycling, and fire mode display |
| [game-weapons-headshot](game-weapons-headshot/spec.md) | `GAME-WEAPONS-HEADSHOT` | Headshot detection, headshot damage multiplier, and headshot marker |
| [game-weapons-holster](game-weapons-holster/spec.md) | `GAME-WEAPONS-HOLSTER` | Weapon holstering, quick swap, and holster animation |
| [game-weapons-jam](game-weapons-jam/spec.md) | `GAME-WEAPONS-JAM` | Weapon jamming chance, jam state, and jam clearing |
| [game-weapons-kill-count](game-weapons-kill-count/spec.md) | `GAME-WEAPONS-KILL-COUNT` | Weapon kill counter, kill statistics, and kill display |
| [game-weapons-killfeed-text](game-weapons-killfeed-text/spec.md) | `GAME-WEAPONS-KILLFEED-TEXT` | Killfeed custom text, killfeed icon, and killfeed color coding |
| [game-weapons-killstreak](game-weapons-killstreak/spec.md) | `GAME-WEAPONS-KILLSTREAK` | Killstreak counter, killstreak multiplier, and killstreak reward |
| [game-weapons-mag-swap](game-weapons-mag-swap/spec.md) | `GAME-WEAPONS-MAG-SWAP` | Magazine swap timing, swap interruptibility, and swap progress |
| [game-weapons-melee](game-weapons-melee/spec.md) | `GAME-WEAPONS-MELEE` | Melee weapon types, melee combat, and melee hit detection |
| [game-weapons-melee-types](game-weapons-melee-types/spec.md) | `GAME-WEAPONS-MELEE-TYPES` | Knife types, bat types, and melee variety |
| [game-weapons-overheat](game-weapons-overheat/spec.md) | `GAME-WEAPONS-OVERHEAT` | Weapon overheating, heat gauge, and cool-down mechanics |
| [game-weapons-pickup](game-weapons-pickup/spec.md) | `GAME-WEAPONS-PICKUP` | Weapon pickup interaction, pickup proximity, and pickup animation |
| [game-weapons-pistols](game-weapons-pistols/spec.md) | `GAME-WEAPONS-PISTOLS` | Pistol weapon types, pistol handling, and pistol attachments |
| [game-weapons-recoil](game-weapons-recoil/spec.md) | `GAME-WEAPONS-RECOIL` | Weapon recoil, recoil pattern, and recoil recovery |
| [game-weapons-reload](game-weapons-reload/spec.md) | `GAME-WEAPONS-RELOAD` | Reload animation, reload timing, quick reload, and partial reload |
| [game-weapons-rifles](game-weapons-rifles/spec.md) | `GAME-WEAPONS-RIFLES` | Assault rifle types, rifle ballistics, and rifle attachments |
| [game-weapons-shell](game-weapons-shell/spec.md) | `GAME-WEAPONS-SHELL` | Shell ejection, shell casings, and shell physics |
| [game-weapons-shotguns](game-weapons-shotguns/spec.md) | `GAME-WEAPONS-SHOTGUNS` | Shotgun types, shotgun ballistics, and shotgun attachments |
| [game-weapons-smgs](game-weapons-smgs/spec.md) | `GAME-WEAPONS-SMGS` | Submachine gun types, SMG handling, and SMG attachments |
| [game-weapons-snipers](game-weapons-snipers/spec.md) | `GAME-WEAPONS-SNIPERS` | Sniper rifle types, scope system, and long-range ballistics |
| [game-weapons-swing](game-weapons-swing/spec.md) | `GAME-WEAPONS-SWING` | Melee swing animation, swing detection, and swing damage area |
| [game-weapons-turrets](game-weapons-turrets/spec.md) | `GAME-WEAPONS-TURRETS` | Turret types, turret deployment, and turret controls |
| [game-weapons-world-model](game-weapons-world-model/spec.md) | `GAME-WEAPONS-WORLD-MODEL` | Weapon world model rendering, weapon aiming model, and weapon idle animation |
| [game-weapons-xp-kill](game-weapons-xp-kill/spec.md) | `GAME-WEAPONS-KILL-XP` | Kill XP reward, XP display on kill, and kill XP accumulation |
| [game-weather-impact-gameplay](game-weather-impact-gameplay/spec.md) | `GAME-WEATHER-IMPACT-GAME` | Weather effects on gameplay, traction, and visibility |
| [game-weather-lightning](game-weather-lightning/spec.md) | `GAME-WEATHER-LIGHTNING` | Lightning strikes, thunder sounds, and lightning effects |
| [game-weather-precipitation](game-weather-precipitation/spec.md) | `GAME-WEATHER-PRECIPITATION` | Rain particles, snow particles, and precipitation physics |
| [game-weather-system](game-weather-system/spec.md) | `GAME-WEATHER-SYSTEM` | Weather types, weather transitions, and weather effects |
| [game-weather-time](game-weather-time/spec.md) | `GAME-WEATHER-TIME` | Day-night cycle, sunrise, sunset, and time-based lighting |
