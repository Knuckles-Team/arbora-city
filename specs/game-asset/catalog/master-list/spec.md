# GAME-ASSET-CATALOG-MASTER-LIST — Complete game asset inventory for Arbora City

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender review).
Public provenance: this specification.

## Outcome

A single source-of-truth inventory of every game asset needed for Arbora City, organized by category. Each asset has a unique ID, category classification, file format, and poly budget (or equivalent constraint). Relationships between assets (weapon → attachment → material, character → animation, building → interior) are documented.

## Master Asset Inventory

### 1. Environmental Assets

#### 1.1 Roads (20 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `road.straight-10` | road | GLB | 3000 | Straight road, 10m segment |
| 2 | `road.straight-20` | road | GLB | 3000 | Straight road, 20m segment |
| 3 | `road.straight-50` | road | GLB | 3000 | Straight road, 50m segment |
| 4 | `road.bend-left-10` | road | GLB | 3500 | 90° left bend, 10m radius |
| 5 | `road.bend-right-10` | road | GLB | 3500 | 90° right bend, 10m radius |
| 6 | `road.bend-left-20` | road | GLB | 3500 | 90° left bend, 20m radius |
| 7 | `road.bend-right-20` | road | GLB | 3500 | 90° right bend, 20m radius |
| 8 | `road.t-junction` | road | GLB | 4000 | T-junction |
| 9 | `road.cross-junction` | road | GLB | 4500 | 4-way cross junction |
| 10 | `road.roundabout` | road | GLB | 4000 | Roundabout |
| 11 | `road.y-junction` | road | GLB | 3800 | Y-junction |
| 12 | `road.dead-end` | road | GLB | 3200 | Dead-end cap |
| 13 | `road.crosswalk` | road | GLB | 2500 | Crosswalk markings |
| 14 | `road.bike-lane` | road | GLB | 2500 | Bike lane marking |
| 15 | `road.bridge-10` | road | GLB | 5000 | Bridge segment, 10m span |
| 16 | `road.bridge-20` | road | GLB | 5000 | Bridge segment, 20m span |
| 17 | `road.underpass` | road | GLB | 6000 | Underpass structure |
| 18 | `road.traffic-island` | road | GLB | 1500 | Central traffic island |
| 19 | `road.roundabout-center` | road | GLB | 2000 | Roundabout center island |
| 20 | `road.roundabout-inner` | road | GLB | 2500 | Roundabout inner ring |

#### 1.2 Props (16 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `prop.streetlamp` | prop | GLB | 1500 | Street light pole |
| 2 | `prop.traffic-signal` | prop | GLB | 2000 | Traffic light assembly |
| 3 | `prop.bench` | prop | GLB | 800 | Park street bench |
| 4 | `prop.billboard` | prop | GLB | 2500 | Large advertising billboard |
| 5 | `prop.mailbox` | prop | GLB | 600 | Postal collection box |
| 6 | `prop.fire-hydrant` | prop | GLB | 400 | Fire hydrant |
| 7 | `prop.bus-stop` | prop | GLB | 1200 | Bus stop shelter |
| 8 | `prop.phone-booth` | prop | GLB | 1000 | Public phone booth |
| 9 | `prop.litter-bin` | prop | GLB | 500 | Street litter bin |
| 10 | `prop.wheelchair-ramp` | prop | GLB | 800 | Accessibility ramp |
| 11 | `prop.fountain` | prop | GLB | 3000 | Decorative water fountain |
| 12 | `prop.atm` | prop | GLB | 1500 | ATM kiosk |
| 13 | `prop.newsstand` | prop | GLB | 1200 | Newspaper vendor stand |
| 14 | `prop.dog-park` | prop | GLB | 2000 | Dog park enclosure |
| 15 | `prop.planter` | prop | GLB | 600 | Street planter box |
| 16 | `prop.flagpole` | prop | GLB | 800 | Flagpole with banner |

#### 1.3 Landscape (7 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `landscape.broadleaf` | landscape | GLB | 3000 | Broadleaf tree (oak/maple) |
| 2 | `landscape.palm` | landscape | GLB | 2000 | Palm tree |
| 3 | `landscape.conifer` | landscape | GLB | 2500 | Conifer tree (pine/spruce) |
| 4 | `landscape.shrub` | landscape | GLB | 1000 | Decorative shrub |
| 5 | `landscape.flower` | landscape | GLB | 500 | Flower bed / planter |
| 6 | `landscape.reef-rocks` | landscape | GLB | 2000 | Coral reef rock formations |
| 7 | `landscape.sand-dune` | landscape | GLB | 1500 | Sand dune formation |

#### 1.4 Vehicles (9 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `vehicle.hatchback` | vehicle | GLB | 8000 | Compact hatchback |
| 2 | `vehicle.sedan` | vehicle | GLB | 9000 | Mid-size sedan |
| 3 | `vehicle.taxi` | vehicle | GLB | 9000 | Livery taxi sedan |
| 4 | `vehicle.van` | vehicle | GLB | 10000 | Cargo/passenger van |
| 5 | `vehicle.truck` | vehicle | GLB | 12000 | Heavy goods truck |
| 6 | `vehicle.bus` | vehicle | GLB | 15000 | City transit bus |
| 7 | `vehicle.ambulance` | vehicle | GLB | 10000 | Emergency ambulance |
| 8 | `vehicle.patrol` | vehicle | GLB | 10000 | Police patrol car |
| 9 | `vehicle.motorcycle` | vehicle | GLB | 5000 | Street motorcycle |

#### 1.5 Architecture — Modular Components (16 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `arch.plinth` | architecture | GLB | 2000 | Building base plinth |
| 2 | `arch.bay-solid` | architecture | GLB | 1500 | Solid wall bay section |
| 3 | `arch.bay-window` | architecture | GLB | 1800 | Window bay section |
| 4 | `arch.bay-corner` | architecture | GLB | 1600 | Corner bay section |
| 5 | `arch.portal` | architecture | GLB | 1200 | Doorway/portal frame |
| 6 | `arch.awning` | architecture | GLB | 800 | Shop front awning |
| 7 | `arch.roof-flat` | architecture | GLB | 2500 | Flat roof section |
| 8 | `arch.roof-sloped` | architecture | GLB | 2500 | Sloped roof section |
| 9 | `arch.roof-domed` | architecture | GLB | 3000 | Domed roof section |
| 10 | `arch.column-classic` | architecture | GLB | 1200 | Classic decorative column |
| 11 | `arch.column-modern` | architecture | GLB | 1000 | Modern pillar |
| 12 | `arch.balcony` | architecture | GLB | 2000 | Balcony with railing |
| 13 | `arch.gargoyle` | architecture | GLB | 600 | Decorative gargoyle |
| 14 | `arch.stained-glass` | architecture | GLB | 1500 | Stained glass window |
| 15 | `arch.fountain-ext` | architecture | GLB | 3000 | Exterior water fountain |
| 16 | `arch.wall-gate` | architecture | GLB | 2500 | Arched gate wall |

#### 1.6 Buildings (12 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `building.shop-bakery` | building | GLB | 8000 | Bakery storefront |
| 2 | `building.shop-mechanic` | building | GLB | 8000 | Auto repair shop |
| 3 | `building.apartment` | building | GLB | 12000 | Multi-floor apartment |
| 4 | `building.house` | building | GLB | 6000 | Detached house |
| 5 | `building.clinic` | building | GLB | 10000 | Medical clinic |
| 6 | `building.school` | building | GLB | 15000 | School building |
| 7 | `building.hotel` | building | GLB | 14000 | Hotel/inn |
| 8 | `building.mosque` | building | GLB | 10000 | Mosque with minaret |
| 9 | `building.garage` | building | GLB | 5000 | Vehicle garage |
| 10 | `building.gas-station` | building | GLB | 7000 | Gas station canopy |
| 11 | `building.hospital` | building | GLB | 18000 | Full hospital |
| 12 | `building.apartments-block` | building | GLB | 20000 | Apartment block complex |

#### 1.7 Interiors (12 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `interior.floor-tile` | interior | GLB | 2000 | Tiled floor section |
| 2 | `interior.dining-table` | interior | GLB | 1500 | Dining table with chairs |
| 3 | `interior.shelf` | interior | GLB | 1000 | Wall shelf unit |
| 4 | `interior.reception` | interior | GLB | 2000 | Reception desk |
| 5 | `interior.patient-bed` | interior | GLB | 1500 | Hospital patient bed |
| 6 | `interior.kitchen-counters` | interior | GLB | 2500 | Kitchen counter unit |
| 7 | `interior.shower` | interior | GLB | 1800 | Shower stall |
| 8 | `interior.toilet` | interior | GLB | 800 | Toilet suite |
| 9 | `interior.desk-office` | interior | GLB | 1200 | Office desk |
| 10 | `interior.chair-office` | interior | GLB | 800 | Office chair |
| 11 | `interior.cabins-small` | interior | GLB | 1500 | Small cabin interior |
| 12 | `interior.cabins-large` | interior | GLB | 2500 | Large cabin interior |

### 2. Marine Assets (6 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `marine.fishing-boat` | marine | GLB | 8000 | Small fishing boat |
| 2 | `marine.cargo-ship` | marine | GLB | 15000 | Cargo vessel |
| 3 | `marine.yacht` | marine | GLB | 10000 | Luxury yacht |
| 4 | `marine.kayak` | marine | GLB | 1500 | Inflatable kayak |
| 5 | `marine.pwc` | marine | GLB | 4000 | Personal watercraft |
| 6 | `marine.buoy` | marine | GLB | 500 | Navigation buoy |

### 3. Infrastructure (13 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `infra.power-pole` | infra | GLB | 1000 | Utility power pole |
| 2 | `infra.transformer` | infra | GLB | 1500 | Power transformer box |
| 3 | `infra.manhole` | infra | GLB | 500 | Manhole cover |
| 4 | `infra.storm-drain` | infra | GLB | 600 | Storm drain grate |
| 5 | `infra.water-tower` | infra | GLB | 3000 | Water tower |
| 6 | `infra.solar-panel` | infra | GLB | 2000 | Solar panel array |
| 7 | `infra.wind-turbine` | infra | GLB | 4000 | Small wind turbine |
| 8 | `infra.charging-station` | infra | GLB | 2500 | EV charging station |
| 9 | `infra.fiber-cabinet` | infra | GLB | 800 | Telecom cabinet |
| 10 | `infra.signal-tower` | infra | GLB | 3000 | Cellular signal tower |
| 11 | `infra.satellite-dish` | infra | GLB | 1500 | Satellite dish |
| 12 | `infra.substation` | infra | GLB | 5000 | Electrical substation |
| 13 | `infra.waste-facility` | infra | GLB | 4000 | Waste processing facility |

### 4. Commerce (11 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `commerce.store-general` | commerce | GLB | 8000 | General store |
| 2 | `commerce.convenience` | commerce | GLB | 6000 | Convenience store |
| 3 | `commerce.market` | commerce | GLB | 10000 | Open-air market stall |
| 4 | `commerce.cafe` | commerce | GLB | 7000 | Coffee shop/cafe |
| 5 | `commerce.restaurant` | commerce | GLB | 9000 | Full restaurant |
| 6 | `commerce.bar` | commerce | GLB | 7500 | Bar/pub |
| 7 | `commerce.hotel-ext` | commerce | GLB | 14000 | Hotel exterior |
| 8 | `commerce.atm-shelter` | commerce | GLB | 1200 | ATM shelter structure |
| 9 | `commerce.vending` | commerce | GLB | 800 | Vending machine |
| 10 | `commerce.kiosk` | commerce | GLB | 1500 | Info/info kiosk |
| 11 | `commerce.cashier` | commerce | GLB | 1000 | Checkout counter |

### 5. Industry (17 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `industry.factory-main` | industry | GLB | 12000 | Main factory building |
| 2 | `industry.warehouse` | industry | GLB | 10000 | Storage warehouse |
| 3 | `industry.garage` | industry | GLB | 5000 | Auto repair garage |
| 4 | `industry.refinery` | industry | GLB | 15000 | Oil refinery unit |
| 5 | `industry.power-plant` | industry | GLB | 18000 | Power plant building |
| 6 | `industry.fish-factory` | industry | GLB | 8000 | Fish processing plant |
| 7 | `industry.bakery-ext` | industry | GLB | 6000 | Commercial bakery exterior |
| 8 | `industry.mechanic-bay` | industry | GLB | 7000 | Mechanic service bay |
| 9 | `industry.cargo-crane` | industry | GLB | 5000 | Shipping container crane |
| 10 | `industry.containers` | industry | GLB | 2500 | Shipping container stack |
| 11 | `industry.conveyor` | industry | GLB | 4000 | Conveyor belt system |
| 12 | `industry.generators` | industry | GLB | 3000 | Diesel generator unit |
| 13 | `industry.furnace` | industry | GLB | 4500 | Industrial furnace |
| 14 | `industry.storage-tanks` | industry | GLB | 3500 | Liquid storage tanks |
| 15 | `industry.chimney` | industry | GLB | 2000 | Factory chimney/stack |
| 16 | `industry.loading-dock` | industry | GLB | 3000 | Loading dock platform |
| 17 | `industry.belt-factory` | industry | GLB | 5000 | Factory belt system |

### 6. Wild (6 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `wild.forest` | wild | GLB | 4000 | Dense forest area |
| 2 | `wild.desert` | wild | GLB | 3000 | Desert terrain |
| 3 | `wild.mountains` | wild | GLB | 6000 | Mountain range section |
| 4 | `wild.lakes` | wild | GLB | 3500 | Lake shore area |
| 5 | `wild.jungle` | wild | GLB | 5000 | Jungle/overgrowth |
| 6 | `wild.caves` | wild | GLB | 4500 | Cave entrance area |

### 7. Fleet (12 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `fleet.car-hatchback` | fleet | GLB | 8000 | Hatchback (fleet variant) |
| 2 | `fleet.car-sedan` | fleet | GLB | 9000 | Sedan (fleet variant) |
| 3 | `fleet.car-suv` | fleet | GLB | 10000 | Sport utility vehicle |
| 4 | `fleet.car-sports` | fleet | GLB | 9500 | Sports car |
| 5 | `fleet.truck-pickup` | fleet | GLB | 10000 | Pickup truck |
| 6 | `fleet.van-passenger` | fleet | GLB | 10000 | Passenger van |
| 7 | `fleet.bus-city` | fleet | GLB | 15000 | City bus |
| 8 | `fleet.bus-school` | fleet | GLB | 15000 | School bus |
| 9 | `fleet.motorcycle` | fleet | GLB | 5000 | Motorcycle |
| 10 | `fleet.bicycle` | fleet | GLB | 1000 | Bicycle |
| 11 | `fleet.tricycle` | fleet | GLB | 1500 | Cargo tricycle |
| 12 | `fleet.wheelchair` | fleet | GLB | 800 | Wheelchair |

### 8. Civic (15 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `civic.police-station` | civic | GLB | 12000 | Police station building |
| 2 | `civic.fire-station` | civic | GLB | 10000 | Fire station building |
| 3 | `civic.library` | civic | GLB | 10000 | Public library |
| 4 | `civic.town-hall` | civic | GLB | 14000 | City hall/municipal |
| 5 | `civic.courthouse` | civic | GLB | 15000 | Courthouse |
| 6 | `civic.post-office` | civic | GLB | 6000 | Post office |
| 7 | `civic.community` | civic | GLB | 8000 | Community center |
| 8 | `civic.cinema` | civic | GLB | 10000 | Movie theater |
| 9 | `civic.museum` | civic | GLB | 12000 | Museum building |
| 10 | `civic.swimming-pool` | civic | GLB | 8000 | Public swimming pool |
| 11 | `civic.gym` | civic | GLB | 10000 | Public gym |
| 12 | `civic.parking-structure` | civic | GLB | 15000 | Multi-level parking |
| 13 | `civic.bus-depot` | civic | GLB | 12000 | Bus depot/terminal |
| 14 | `civic.prison` | civic | GLB | 18000 | Prison facility |
| 15 | `civic.fire-station-ext` | civic | GLB | 5000 | Fire station exterior props |

### 9. Parks (9 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `park.playground` | park | GLB | 4000 | Children playground |
| 2 | `park.tennis-court` | park | GLB | 3500 | Tennis court |
| 3 | `park.basketball-court` | park | GLB | 3000 | Basketball court |
| 4 | `park.soccer-field` | park | GLB | 5000 | Soccer pitch |
| 5 | `park.garden` | park | GLB | 2500 | Formal garden area |
| 6 | `park.walking-path` | park | GLB | 1500 | Walking path segment |
| 7 | `park.dog-park-fence` | park | GLB | 2000 | Dog park enclosure |
| 8 | `park.outdoor-fitness` | park | GLB | 3000 | Outdoor gym equipment |
| 9 | `park.bandstand` | park | GLB | 2500 | Open-air bandstand |

### 10. Public (14 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `public.fountain-ext` | public | GLB | 3000 | Plaza water fountain |
| 2 | `public.sculpture` | public | GLB | 2500 | Public art sculpture |
| 3 | `public.memorial` | public | GLB | 3000 | War memorial |
| 4 | `public.clock-tower` | public | GLB | 4000 | Street clock tower |
| 5 | `public-monument` | public | GLB | 2000 | Public monument |
| 6 | `public-bench-park` | public | GLB | 800 | Park bench |
| 7 | `public-map-board` | public | GLB | 600 | City map/info board |
| 8 | `public-sign-road` | public | GLB | 400 | Road directional sign |
| 9 | `public-sign-walk` | public | GLB | 300 | Walking trail sign |
| 10 | `public-lamp-park` | public | GLB | 1200 | Park lamp post |
| 11 | `public-vending-machine` | public | GLB | 800 | Public vending unit |
| 12 | `public-bus-shelter` | public | GLB | 1200 | Bus shelter structure |
| 13 | `public-taxi-stand` | public | GLB | 1500 | Taxi stand shelter |
| 14 | `public-wayfinder` | public | GLB | 600 | Wayfinder signpost |

### 11. Fauna (3 families)

| # | Asset ID | Family | Format | Poly Budget | Description |
|---|----------|--------|--------|-------------|-------------|
| 1 | `fauna.bird` | fauna | GLB | 800 | City bird (pigeon/sparrow) |
| 2 | `fauna.fish` | fauna | GLB | 500 | Street fish (aquatic) |
| 3 | `fauna.squirrel` | fauna | GLB | 400 | Urban squirrel |

### 12. Characters (24 assets)

| # | Asset ID | Family | Format | Poly Budget | Notes |
|---|----------|--------|--------|-------------|-------|
| 1 | `character.agent.worker` | agent | GLB | 4000 | Factory worker |
| 2 | `character.agent.dev` | agent | GLB | 4000 | Software developer |
| 3 | `character.agent.analyst` | agent | GLB | 4000 | Data analyst |
| 4 | `character.player.fps` | player | GLB | 3000 | First-person (arms only) |
| 5 | `character.player.tps` | player | GLB | 5000 | Third-person full body |
| 6 | `character.npc-civilian.shopper` | civilian | GLB | 4500 | Mall shopper |
| 7 | `character.npc-civilian.commuter` | civilian | GLB | 4500 | Daily commuter |
| 8 | `character.npc-civilian.worker` | civilian | GLB | 4500 | General worker |
| 9 | `character.npc-civilian.tourist` | civilian | GLB | 4500 | Tourist with camera |
| 10 | `character.npc-official.police` | official | GLB | 5000 | Police officer |
| 11 | `character.npc-official.medic` | official | GLB | 5000 | EMT medic |
| 12 | `character.npc-official.fire` | official | GLB | 5000 | Firefighter |
| 13 | `character.npc-specialist.mechanic` | specialist | GLB | 4500 | Auto mechanic |
| 14 | `character.npc-specialist.chef` | specialist | GLB | 4500 | Restaurant chef |
| 15 | `character.npc-specialist.engineer` | specialist | GLB | 4500 | Civil engineer |
| 16 | `character.npc-specialist.barber` | specialist | GLB | 4500 | Barber |
| 17 | `character.npc-specialist.fisherman` | specialist | GLB | 4500 | Fisherman |
| 18 | `character.facial.idle` | expression | GLB | 2000 | Neutral idle face |
| 19 | `character.facial.happy` | expression | GLB | 2000 | Happy expression |
| 20 | `character.facial.angry` | expression | GLB | 2000 | Angry expression |
| 21 | `character.facial.sad` | expression | GLB | 2000 | Sad expression |
| 22 | `character.facial.surprised` | expression | GLB | 2000 | Surprised expression |
| 23 | `character.walk.standard` | animation | GLB | 0 (anim) | Standard walk cycle |
| 24 | `character.walk.fast` | animation | GLB | 0 (anim) | Fast walk cycle |
| 25 | `character.walk.lazy` | animation | GLB | 0 (anim) | Lazy walk cycle |
| 26 | `character.interact.shop` | animation | GLB | 0 (anim) | Shop interaction |
| 27 | `character.interact.read` | animation | GLB | 0 (anim) | Reading animation |
| 28 | `character.interact.drive` | animation | GLB | 0 (anim) | Vehicle driving |

### 13. Animations (47 animations)

| # | Asset ID | Category | Duration | Format | Description |
|---|----------|----------|----------|--------|-------------|
| 1 | `anim.move.walk` | movement | 0.8s | GLB | Standard walk cycle |
| 2 | `anim.move.run` | movement | 0.6s | GLB | Jogging run |
| 3 | `anim.move.sprint` | movement | 0.5s | GLB | Full sprint |
| 4 | `anim.move.sneak` | movement | 1.2s | GLB | Stealth sneak |
| 5 | `anim.move.fall` | movement | 0.5s | GLB | Falling |
| 6 | `anim.move.climb` | movement | 1.0s | GLB | Scaling wall/fence |
| 7 | `anim.move.swim` | movement | 1.0s | GLB | Swimming cycle |
| 8 | `anim.move.jump` | movement | 0.8s | GLB | Jump arc |
| 9 | `anim.move.crouch` | movement | 0.6s | GLB | Crouch transition |
| 10 | `anim.move.prone` | movement | 0.8s | GLB | Go prone |
| 11 | `anim.combat.idle` | combat | 1.5s | GLB | Combat-ready idle pose |
| 12 | `anim.combat.attack` | combat | 0.4s | GLB | Melee attack swing |
| 13 | `anim.combat.block` | combat | 0.3s | GLB | Defensive block pose |
| 14 | `anim.combat.dodge` | combat | 0.5s | GLB | Roll dodge |
| 15 | `anim.combat.hit-reaction` | combat | 0.6s | GLB | Hit stagger |
| 16 | `anim.combat.death-01` | combat | 1.5s | GLB | Death fall forward |
| 17 | `anim.combat.death-02` | combat | 1.5s | GLB | Death collapse backward |
| 18 | `anim.combat.death-03` | combat | 1.5s | GLB | Death slow collapse |
| 19 | `anim.combat.shoot` | combat | 0.2s | GLB | Gunfire pose |
| 20 | `anim.combat.reloading` | combat | 2.0s | GLB | Reload sequence |
| 21 | `anim.combat.aim-down` | combat | 0.4s | GLB | Aim down sights |
| 22 | `anim.combat.aim-hip` | combat | 0.4s | GLB | Hip fire pose |
| 23 | `anim.combat.throw` | combat | 0.5s | GLB | Throw explosive |
| 24 | `anim.combat.knife` | combat | 0.3s | GLB | Knife melee swing |
| 25 | `anim.interact.open-door` | interaction | 0.8s | GLB | Open door |
| 26 | `anim.interact.pick-up` | interaction | 0.6s | GLB | Pick up item |
| 27 | `anim.interact.drop` | interaction | 0.5s | GLB | Drop item |
| 28 | `anim.interact.use-item` | interaction | 0.8s | GLB | Use consumable item |
| 29 | `anim.interact.eat` | interaction | 1.0s | GLB | Eat animation |
| 30 | `anim.interact.drink` | interaction | 0.8s | GLB | Drink animation |
| 31 | `anim.interact.sit` | interaction | 1.0s | GLB | Sit on chair/ground |
| 32 | `anim.interact.read` | interaction | 1.0s | GLB | Reading animation |
| 33 | `anim.interact.type` | interaction | 0.5s | GLB | Typing on keyboard |
| 34 | `anim.interact.drive` | interaction | 1.0s | GLB | Driving pose |
| 35 | `anim.interact.sail` | interaction | 1.0s | GLB | Sail handling |
| 36 | `anim.interact.fly` | interaction | 1.0s | GLB | Aircraft controls |
| 37 | `anim.vehicle.idle` | vehicle | 1.0s | GLB | Vehicle idle engine |
| 38 | `anim.vehicle.drive-start` | vehicle | 0.8s | GLB | Vehicle acceleration |
| 39 | `anim.vehicle.drive-stop` | vehicle | 0.6s | GLB | Vehicle brake stop |
| 40 | `anim.vehicle.crash-minor` | vehicle | 1.0s | GLB | Minor collision bounce |
| 41 | `anim.vehicle.crash-major` | vehicle | 1.5s | GLB | Major crash tumble |
| 42 | `anim.vehicle.honk` | vehicle | 0.3s | GLB | Horn press |
| 43 | `anim.vehicle.lights` | vehicle | 0.2s | GLB | Light toggle animation |
| 44 | `anim.vehicle.door` | vehicle | 0.5s | GLB | Door open/close |
| 45 | `anim.vfx.muzzle-flash` | vfx | 0.1s | GLB | Muzzle flash frame |
| 46 | `anim.vfx.explosion` | vfx | 0.5s | GLB | Explosion burst frame |
| 47 | `anim.vfx.fire` | vfx | 0.8s | GLB | Fire flicker frame |

### 14. Weapons (21 assets)

| # | Asset ID | Type | Sub-type | Format | Poly Budget |
|---|----------|------|----------|--------|-------------|
| 1 | `weapon.pistol.compact` | pistol | compact | GLB | 2000 |
| 2 | `weapon.pistol.standard` | pistol | standard | GLB | 2000 |
| 3 | `weapon.pistol.deagle` | pistol | deagle | GLB | 2500 |
| 4 | `weapon.rifle.assault` | rifle | assault | GLB | 3000 |
| 5 | `weapon.rifle.battle` | rifle | battle | GLB | 3000 |
| 6 | `weapon.rifle.dmr` | rifle | dmr | GLB | 2800 |
| 7 | `weapon.rifle.light-mg` | rifle | light-mg | GLB | 3200 |
| 8 | `weapon.shotgun.pump` | shotgun | pump | GLB | 2500 |
| 9 | `weapon.shotgun.semi-auto` | shotgun | semi-auto | GLB | 2500 |
| 10 | `weapon.shotgun.auto` | shotgun | auto | GLB | 2800 |
| 11 | `weapon.smgs.standard` | smg | standard | GLB | 2200 |
| 12 | `weapon.smgs.micro` | smg | micro | GLB | 2000 |
| 13 | `weapon.sniper.bolt-action` | sniper | bolt-action | GLB | 2800 |
| 14 | `weapon.sniper.semi-auto` | sniper | semi-auto | GLB | 2600 |
| 15 | `weapon.melee.knife` | melee | knife | GLB | 800 |
| 16 | `weapon.melee.bat` | melee | bat | GLB | 800 |
| 17 | `weapon.melee.crowbar` | melee | crowbar | GLB | 800 |
| 18 | `weapon.melee.shovel` | melee | shovel | GLB | 800 |
| 19 | `weapon.explosive.grenade` | explosive | grenade | GLB | 500 |
| 20 | `weapon.explosive.rocket` | explosive | rocket | GLB | 1000 |
| 21 | `weapon.explosive.mine` | explosive | mine | GLB | 600 |

### 15. Clothing (37 variants)

| # | Asset ID | Slot | Format | Poly Budget | Description |
|---|----------|------|--------|-------------|-------------|
| 1 | `cloth.head.none` | head | GLB | 0 | No headwear |
| 2 | `cloth.head.cap` | head | GLB | 600 | Baseball cap |
| 3 | `cloth.head.helmet` | head | GLB | 1200 | Hard hat / safety helmet |
| 4 | `cloth.head.hood` | head | GLB | 400 | Hoodie hood |
| 5 | `cloth.head.hat` | head | GLB | 500 | Wide-brim hat |
| 6 | `cloth.head.beanie` | head | GLB | 300 | Beanie cap |
| 7 | `cloth.head.balaclava` | head | GLB | 400 | Face balaclava |
| 8 | `cloth.face.none` | face | GLB | 0 | No mask |
| 9 | `cloth.face.surgical` | face | GLB | 200 | Surgical mask |
| 10 | `cloth.face.bandana` | face | GLB | 200 | Bandana cover |
| 11 | `cloth.face.cloth` | face | GLB | 200 | Cloth mask |
| 12 | `cloth.upper.tshirt` | upper | GLB | 1000 | T-shirt |
| 13 | `cloth.upper.hoodie` | upper | GLB | 1200 | Hoodie |
| 14 | `cloth.upper.jacket` | upper | GLB | 1500 | Jacket |
| 15 | `cloth.upper.coat` | upper | GLB | 1800 | Long coat |
| 16 | `cloth.upper.shirt` | upper | GLB | 1000 | Dress shirt |
| 17 | `cloth.upper.vest` | upper | GLB | 800 | Vest / waistcoat |
| 18 | `cloth.upper.suit` | upper | GLB | 1500 | Suit jacket |
| 19 | `cloth.upper.apron` | upper | GLB | 600 | Chef/apron garment |
| 20 | `cloth.upper.overalls` | upper | GLB | 1200 | Overalls / coveralls |
| 21 | `cloth.lower.pants` | lower | GLB | 1200 | Jeans/trousers |
| 22 | `cloth.lower.shorts` | lower | GLB | 800 | Shorts |
| 23 | `cloth.lower.skirt` | lower | GLB | 800 | Skirt |
| 24 | `cloth.lower.dress` | lower | GLB | 1200 | Full dress |
| 25 | `cloth.shoes.sneakers` | shoes | GLB | 600 | Sneakers |
| 26 | `cloth.shoes.boots` | shoes | GLB | 800 | Work boots |
| 27 | `cloth.shoes.dress` | shoes | GLB | 600 | Dress shoes |
| 28 | `cloth.shoes.sandals` | shoes | GLB | 400 | Sandals |
| 29 | `cloth.shoes.heels` | shoes | GLB | 500 | Heels |
| 30 | `cloth.acc.glasses` | accessories | GLB | 100 | Eyeglasses |
| 31 | `cloth.acc.watch` | accessories | GLB | 100 | Wristwatch |
| 32 | `cloth.acc.necklace` | accessories | GLB | 100 | Necklace |
| 33 | `cloth.acc.ring` | accessories | GLB | 50 | Ring |
| 34 | `cloth.acc.earrings` | accessories | GLB | 50 | Earrings |
| 35 | `cloth.acc.headband` | accessories | GLB | 50 | Headband |
| 36 | `cloth.faction.police` | faction | GLB | 2000 | Police uniform set |
| 37 | `cloth.faction.medic` | faction | GLB | 1800 | Medic/EMT uniform |
| 38 | `cloth.faction.fire` | faction | GLB | 2200 | Firefighter turnout gear |
| 39 | `cloth.faction.military` | faction | GLB | 2500 | Military combat uniform |

### 16. Materials (16 base materials × 5 maps each = 80 texture files)

| # | Material ID | Type | Maps Generated | Size Budget |
|---|-------------|------|----------------|-------------|
| 1 | `mat.concrete` | concrete | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 2 | `mat.concrete-dark` | concrete | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 3 | `mat.brick` | brick | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 4 | `mat.brick-painted` | brick | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 5 | `mat.wood` | wood | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 6 | `mat.wood-dark` | wood | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 7 | `mat.tile` | tile | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 8 | `mat.glass` | glass | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 9 | `mat.metal` | metal | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 10 | `mat.metal-painted` | metal | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 11 | `mat.plastic` | plastic | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 12 | `mat.rubber` | rubber | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 13 | `mat.fabric` | fabric | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 14 | `mat.grass` | grass | albedo, normal, roughness, metallic, AO | 2048×2048 |
| 15 | `mat.water` | water | albedo, normal, roughness, metallic, emissive | 2048×2048 |
| 16 | `mat.sign-reflective` | reflective | albedo, normal, roughness, metallic, emissive | 2048×2048 |

### 17. Sound Effects (~185+ files)

| # | Asset ID | Category | Count | Duration | Format | Description |
|---|----------|----------|-------|----------|--------|-------------|
| 1–4 | `sfx.footstep.{concrete,metal,wood,grass}` | footstep | 4 | 0.1s | WAV | Surface footstep sounds |
| 5–7 | `sfx.footstep.{run,land,jump}` | footstep | 3 | 0.15s | WAV | Movement footstep sounds |
| 8–10 | `sfx.footstep.{crouch,swim,climb}` | footstep | 3 | 0.2s | WAV | Special movement sounds |
| 11–20 | `sfx.weapon.{*,*}` | weapon | 10 | 0.08–0.5s | WAV | Pistol, rifle, shotgun, SMG, sniper, melee, explosive, empty click, reload, jam |
| 21–25 | `sfx.vehicle.{start,drive,brake,horn,door}` | vehicle | 5 | 0.2–1.0s | WAV | Vehicle operation sounds |
| 26–30 | `sfx.vehicle.{crash,alarm,engine,accel,idle}` | vehicle | 5 | 0.5–2.0s | WAV | Vehicle state sounds |
| 31–35 | `sfx.interact.{door-open,door-close,keyboard,drawer,chair}` | interaction | 5 | 0.1–0.5s | WAV | Interior interaction sounds |
| 36–40 | `sfx.interact.{phone,pickup,drop,use,eat}` | interaction | 5 | 0.1–1.0s | WAV | Action interaction sounds |
| 41–45 | `sfx.interact.{drink,sit,type,break,success}` | interaction | 5 | 0.1–0.5s | WAV | Interaction state sounds |
| 46–50 | `sfx.env.{city-hum,wind,water,wave,crash}` | environment | 5 | 0.5–2.0s | WAV | Ambient environmental |
| 51–55 | `sfx.env.{birds,traffic,thunder,rain,night}` | environment | 5 | 1.0–2.0s | WAV | Ambient weather/time |
| 56–60 | `sfx.env.{forest,desert,industrial,marina,snow}` | environment | 5 | 1.0–2.0s | WAV | Biome-specific ambience |
| 61–75 | `sfx.npc.{greeting,warning,alert,fear,curiosity,work,talk,laugh,grunt,sigh,shout,distress,call,walk,idle}` | npc | 15 | 0.3–1.5s | WAV | NPC vocalizations (various) |
| 76–100 | `sfx.npc.{greeting,warning,alert,fear,work,talk,laugh,grunt,sigh,shout,distress,call,walk,ready,fire,retreat,surrender,injured,celebrate,curse}` | npc | 25 | 0.3–1.5s | WAV | NPC dialogue fragments (various) |
| 101–110 | `sfx.hud.{click,hover,select,alert,success,failure,warn,complete,empty,overheat}` | hud | 10 | 0.05–0.2s | WAV | UI feedback sounds |
| 111–120 | `sfx.hud.{menu-open,menu-close,swap,confirm,cancel,error,level-up,achievement,bonus,victory}` | hud | 10 | 0.05–0.3s | WAV | Menu and event sounds |
| 121–130 | `sfx.vehicle.{motor,turn-left,turn-right,wind,collision,skid,reverse,park,lock,startup}` | vehicle | 10 | 0.2–1.0s | WAV | Detailed vehicle sounds |
| 131–140 | `sfx.weapon.{shot-pistol,shot-rifle,shot-shotgun,shot-smg,shot-sniper,shot-melee,shot-smoke,shot-flash,shot-silenced,shot-empty}` | weapon | 10 | 0.08–0.3s | WAV | Weapon shot variations |
| 141–150 | `sfx.weapon.{rifle-auto,rifle-burst,rifle-silent,shot-pump,shot-breach,shot-slide,smg-auto,smg-short,melee-swing,melee-hit}` | weapon | 10 | 0.05–0.2s | WAV | Weapon mechanic sounds |
| 151–160 | `sfx.interact.{lockpick,unlock,open-weak,close-firm,explode-small,explode-big,splash-stream,splash-large,dust-cloud,spark-fall}` | interaction | 10 | 0.1–0.5s | WAV | Action effect sounds |
| 161–170 | `sfx.env.{city-day,city-night,rain-light,rain-heavy,snow-fall,wind-gust,thunder-roll,marina-waves,construction,airport}` | environment | 10 | 1.0–2.0s | WAV | Detailed ambient zones |
| 171–185 | `sfx.misc.{ambient-void,transition,loop-drone,heartbeat,sirens-small,sirens-large,doorbell,alarm-clock,typewriter,switch-flip,camera-shutter,metal-clank,glass-break,rune-activate,chime-finish}` | misc | 15 | 0.1–2.0s | WAV | Miscellaneous sounds |

### 18. Music (19 tracks)

| # | Asset ID | Type | Zones/Events | Duration | Format | Description |
|---|----------|------|--------------|----------|--------|-------------|
| 1–7 | `music.zone.{residential,commercial,industrial,civic,park,waterfront,dock}` | zone | specific zone | 3–5 min | OGG | Zone-based ambient music |
| 8–12 | `music.event.{chase,combat,stealth,explore,driving}` | event | gameplay event | 2–4 min | OGG | Event-driven tracks |
| 13–15 | `music.event.{tense,urgent,calm}` | event | mood overlay | 1–3 min | OGG | Dynamic mood tracks |
| 16–19 | `music.env.{dawn,noon,evening,night}` | zone | time-of-day | 2–4 min | OGG | Time-of-day themes |

### 19. HUD Assets (33 assets)

| # | Asset ID | Category | Size | Format | Description |
|---|----------|----------|------|--------|-------------|
| 1 | `hud.health.bar` | health | 256×16 | PNG | Health bar fill |
| 2 | `hud.health.crosshair` | health | 32×32 | PNG | Crosshair reticle |
| 3 | `hud.health.damage` | health | 64×64 | PNG | Red damage vignette |
| 4 | `hud.ammo.counter` | ammo | 128×32 | PNG | Ammo count display |
| 5 | `hud.ammo.magazine` | ammo | 64×64 | PNG | Magazine icon |
| 6 | `hud.ammo.switch` | ammo | 128×32 | PNG | Weapon switch icon |
| 7 | `hud.minimap.background` | minimap | 256×256 | PNG | Map background |
| 8 | `hud.minimap.icon` | minimap | 16×16 | PNG | Map unit icon |
| 9 | `hud.minimap.compass` | minimap | 64×32 | PNG | Compass ring |
| 10 | `hud.minimap.radar` | minimap | 64×64 | PNG | Radar sweep |
| 11 | `hud.notification.alert` | notification | 256×64 | PNG | Alert popup |
| 12 | `hud.notification.success` | notification | 256×64 | PNG | Success popup |
| 13 | `hud.notification.failure` | notification | 256×64 | PNG | Failure popup |
| 14 | `hud.notification.info` | notification | 256×64 | PNG | Info popup |
| 15 | `hud.menu.main` | menu | 512×512 | PNG | Main menu background |
| 16 | `hud.menu.pause` | menu | 512×256 | PNG | Pause menu overlay |
| 17 | `hud.menu.inventory` | menu | 512×384 | PNG | Inventory screen |
| 18 | `hud.menu.settings` | menu | 512×384 | PNG | Settings screen |
| 19 | `hud.menu.map` | menu | 512×512 | PNG | Map screen |
| 20 | `hud.cursor.default` | cursor | 32×32 | PNG | Default pointer |
| 21 | `hud.cursor.pointer` | cursor | 32×32 | PNG | Click pointer |
| 22 | `hud.cursor.text` | cursor | 32×32 | PNG | Text input cursor |

### 20. VFX (15 effect definitions)

| # | Asset ID | Category | Sub-type | Particles | Format | Description |
|---|----------|----------|----------|-----------|--------|-------------|
| 1 | `vfx.explosion.small` | explosion | small | 200 | GLB | Small explosion burst |
| 2 | `vfx.explosion.medium` | explosion | medium | 500 | GLB | Medium explosion |
| 3 | `vfx.explosion.large` | explosion | large | 1000 | GLB | Large explosion |
| 4 | `vfx.smoke.white` | smoke | white | 300 | GLB | White smoke (steam) |
| 5 | `vfx.smoke.black` | smoke | black | 300 | GLB | Black smoke (fire) |
| 6 | `vfx.smoke.fire` | smoke | fire | 400 | GLB | Fire smoke (grey-orange) |
| 7 | `vfx.fire.small` | fire | small | 500 | GLB | Small fire |
| 8 | `vfx.fire.large` | fire | large | 800 | GLB | Large fire |
| 9 | `vfx.water.splash` | water | splash | 200 | GLB | Water splash burst |
| 10 | `vfx.water.stream` | water | stream | 300 | GLB | Water stream flow |
| 11 | `vfx.water.wave` | water | wave | 400 | GLB | Wave crest |
| 12 | `vfx.dust.cloud` | dust | cloud | 150 | GLB | Dust cloud |
| 13 | `vfx.dust.trail` | dust | trail | 100 | GLB | Dust trail behind |
| 14 | `vfx.spark.sparks` | spark | sparks | 50 | GLB | Spark burst |
| 15 | `vfx.spark.welding` | spark | welding | 30 | GLB | Welding arc |
| 16 | `vfx.lightning.bolt` | lighting | lightning | 20 | GLB | Lightning bolt |
| 17 | `vfx.lightning.flash` | lighting | flash | 0 | GLB | Flash frame |
| 18 | `vfx.damage.bullet-hole` | damage | bullet | 0 | GLB | Bullet hole decal |
| 19 | `vfx.damage.crack` | damage | crack | 0 | GLB | Impact crack |
| 20 | `vfx.damage.debris` | damage | debris | 80 | GLB | Impact debris burst |

### 21. Equipment/Tools (70 assets)

#### 21.1 Backpacks (16 variants, see `specs/game-asset/equipment/backpacks/spec.md`)
Small (3), Medium (6), Large (4), Duffel (3), Tactical (4)

#### 21.2 Tools (10)

| # | Asset ID | Format | Poly Budget | Description |
|---|----------|--------|-------------|-------------|
| 1 | `tool.repair-kit` | GLB | 800 | Multi-purpose repair kit |
| 2 | `tool.lockpick` | GLB | 200 | Lockpick set |
| 3 | `tool.crowbar` | GLB | 600 | Crowbar |
| 4 | `tool.flashlight` | GLB | 400 | Hand flashlight |
| 5 | `tool.radio` | GLB | 500 | Walkie-talkie radio |
| 6 | `tool.med-kit` | GLB | 600 | Medical kit |
| 7 | `tool.camera` | GLB | 500 | Digital camera |
| 8 | `tool.scanner` | GLB | 400 | handheld scanner |
| 9 | `tool.multi-tool` | GLB | 400 | Multi-tool |
| 10 | `tool.climbing-gear` | GLB | 700 | Climbing harness and rope |

#### 21.3 Consumables (15)

| # | Asset ID | Sub-type | Format | Description |
|---|----------|----------|--------|-------------|
| 1–5 | `consumable.food.{bread,can,bar,apple,sandwich}` | food | GLB | Food items |
| 6–8 | `consumable.drink.{water,soda,energy}` | drink | GLB | Drink items |
| 9–11 | `consumable.med.{bandage,pills,syringe}` | medicine | GLB | Medical consumables |
| 12–13 | `consumable.stimulant.{coffe,patch}` | stimulant | GLB | Stimulant items |
| 14–15 | `consumable.alcohol.{beer,whiskey}` | alcohol | GLB | Alcohol items |

#### 21.4 Weapon Attachments (30)

| # | Asset ID | Type | Format | Poly Budget | Description |
|---|----------|------|--------|-------------|-------------|
| 1–5 | `attach.sight.{red-dot,holographic,acu,4x-scopes,8x-scopes}` | sight | GLB | 500–1200 | 5 sight types |
| 6–9 | `attach.muzzle.{suppressor,flash-hider,compensator,breach}` | muzzle | GLB | 300–600 | 4 muzzle devices |
| 10–13 | `attach.grip.{vertical,angled,thumb,rubber}` | grip | GLB | 200–500 | 4 grip types |
| 14–17 | `attach.barrel.{short,long,heavy,silenced}` | barrel | GLB | 400–800 | 4 barrel types |
| 18–22 | `attach.magazine.{extended,quick-ex,drum,silver,alpha}` | magazine | GLB | 200–500 | 5 magazine types |
| 23–25 | `attach.stock.{folding,bullet-pull,sniper}` | stock | GLB | 400–600 | 3 stock types |
| 26–30 | `attach.other.{laser,iri,foregrip,holster,sling}` | other | GLB | 100–400 | 5 misc attachments |

## Asset Relationships

### 1. Building → Architecture → Material

```
building.shop-bakery
  ├── arch.plinth (base)
  ├── arch.bay-window ×3 (shop windows)
  ├── arch.bay-solid ×2 (side walls)
  ├── arch.portal ×1 (entrance)
  ├── arch.awning ×1 (shop front)
  └── arch.roof-flat ×1 (top)
      └── mat.concrete (albedo, normal, roughness, metallic, AO)
      └── mat.glass (for windows)
      └── mat.tile (for plinth)
```

### 2. Weapon → Attachment → Material

```
weapon.rifle.assault
  ├── attach.sight.4x-scopes
  ├── attach.muzzle.suppressor
  ├── attach.grip.vertical
  ├── attach.barrel.long
  ├── attach.magazine.extended
  └── attach.stock.folding
      └── mat.metal (receiver, barrel)
      └── mat.plastic (grips, mag)
      └── mat.metal-painted (sight body)
```

### 3. Character → Clothing → Material → Animation

```
character.agent.worker
  ├── cloth.upper.shirt (mat.fabric)
  ├── cloth.lower.pants (mat.fabric)
  ├── cloth.head.helmet (mat.metal)
  ├── cloth.shoes.boots (mat.rubber, mat.fabric)
  ├── anim.move.walk (walk cycle)
  ├── anim.move.run (run cycle)
  ├── anim.interact.pick-up (action)
  └── anim.combat.shoot (combat)
```

### 4. Vehicle → Marine/Infrastructure

```
vehicle.truck
  ├── wheel (mat.rubber) ×4
  ├── chassis (mat.metal)
  ├── cargo-bed (mat.metal-painted)
  ├── lights (mat.glass, emissive)
  ├── anim.vehicle.drive-start
  ├── anim.vehicle.drive-stop
  └── sfx.vehicle.{drive,brake,horn,start} (audio bind)
```

### 5. Interior → Props → Material

```
interior.kitchen-counters
  ├── countertop (mat.tile)
  ├── cabinets (mat.wood)
  ├── sink (mat.metal-painted)
  ├── interior.shelf (storage, mat.wood)
  └── interior.chair-office (dining, mat.fabric)
```

### 6. Zone Template → Building + Road + Prop

```
zone.residential_01
  ├── road.straight-10 ×3
  ├── road.cross-junction ×1
  ├── building.apartment ×2
  ├── building.house ×4
  ├── prop.streetlamp ×6
  ├── prop.bench ×3
  ├── prop.planter ×4
  └── landscape.broadleaf ×8
```

### 7. Equipment → Consumable → Backpack

```
backpack.tactical.milspec
  ├── tool.repair-kit (slot 1)
  ├── tool.med-kit (slot 2)
  ├── consumable.food.bread ×3 (slot 3, stacked)
  ├── consumable.drink.water ×2 (slot 4, stacked)
  ├── weapon.pistol.standard (quick slot 1)
  ├── attach.sight.red-dot (attached)
  └── sfx.interact.{pickup,use} (bind)
```

## Asset Count Summary

| Category | Families/Assets | Total Files (incl. LODs/maps) |
|----------|----------------|-------------------------------|
| Environmental – Roads | 20 families | ~200 (LOD3 × 20 variants) |
| Environmental – Props | 16 families | ~160 |
| Environmental – Landscape | 7 families | ~70 |
| Environmental – Vehicles | 9 families | ~90 |
| Environmental – Architecture | 16 families | ~160 |
| Environmental – Buildings | 12 families | ~120 |
| Environmental – Interiors | 12 families | ~120 |
| Marine | 6 families | ~60 |
| Infrastructure | 13 families | ~130 |
| Commerce | 11 families | ~110 |
| Industry | 17 families | ~170 |
| Wild | 6 families | ~60 |
| Fleet | 12 families | ~120 |
| Civic | 15 families | ~150 |
| Parks | 9 families | ~90 |
| Public | 14 families | ~140 |
| Fauna | 3 families | ~30 |
| Characters | 28 assets | ~280 (including animation binds) |
| Animations | 47 animations | ~47 |
| Weapons | 21 assets | ~210 (attach variants) |
| Clothing | 39 variants | ~390 (color variants) |
| Materials | 16 base × 5 maps | 80 texture files |
| Sound Effects | ~185+ | ~185+ WAV files |
| Music | 19 tracks | 19 OGG files |
| HUD | 22 assets | 22 PNG files |
| VFX | 20 definitions | ~20 GLB + particle configs |
| Equipment – Backpacks | 16 variants | 16 GLB |
| Equipment – Tools | 10 | 10 GLB |
| Equipment – Consumables | 15 | 15 GLB |
| Equipment – Attachments | 30 | 30 GLB |
| **Total** | **~370 unique asset types** | **~1,600+ generated files (incl. variants, LODs, maps)** |

## Why a new spec

The kit (`specs/kit`) defines the environmental build system (roads, buildings, props, vehicles via Blender). This spec catalogs every asset that the game needs across all categories — environmental, character, weapon, clothing, material, sound, music, HUD, VFX, and equipment. It bridges the gap between the kit's environmental generation and the full game asset requirement.

## Traceability

| Label | Rows | Design section |
|-------|------|----------------|
| Environmental (roads, props, landscape, vehicles, architecture, buildings, interiors, marine, infrastructure, commerce, industry, wild, fleet, civic, parks, public, fauna) | GAME-ASSET-CATALOG-MASTER-LIST-R001 through R070 | Section 1–16 |
| Characters | GAME-ASSET-CATALOG-MASTER-LIST-R071 through R095 | Section 12 |
| Animations | GAME-ASSET-CATALOG-MASTER-LIST-R096 through R142 | Section 13 |
| Weapons | GAME-ASSET-CATALOG-MASTER-LIST-R143 through R163 | Section 14 |
| Clothing | GAME-ASSET-CATALOG-MASTER-LIST-R164 through R202 | Section 15 |
| Materials | GAME-ASSET-CATALOG-MASTER-LIST-R203 through R218 | Section 16 |
| Sound | GAME-ASSET-CATALOG-MASTER-LIST-R219 through R230 | Section 17 |
| Music | GAME-ASSET-CATALOG-MASTER-LIST-R231 through R235 | Section 18 |
| HUD | GAME-ASSET-CATALOG-MASTER-LIST-R236 through R248 | Section 19 |
| VFX | GAME-ASSET-CATALOG-MASTER-LIST-R249 through R259 | Section 20 |
| Equipment | GAME-ASSET-CATALOG-MASTER-LIST-R260 through R270 | Section 21 |
| Relationships | GAME-ASSET-CATALOG-MASTER-LIST-R271 through R275 | Section Relationships |
| Asset Count Summary | GAME-ASSET-CATALOG-MASTER-LIST-R276 | Section 21 |

A question that blocks a row carries the marker `[NEEDS CLARIFICATION: <question>]` in this file.
