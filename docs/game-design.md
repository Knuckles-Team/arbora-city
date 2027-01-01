# Arbora City: the game design

Status: proposal. Once approved, it replaces the earlier vision, and the specs are restructured to follow it.

## The game

You build and run a city, live in it at street level, and fly from it to any other world. The agents that work for you live there too: you can walk up to one, talk to it and give it work.

Three experiences share one world:

| You are | You do |
|---|---|
| The mayor | Draw roads, zone land, place buildings, run services and the budget |
| A person in the street | Walk, drive, enter buildings, meet residents and agents |
| A traveller | Take off, fly to another planet, star system or galaxy, land anywhere |

There is one world, one clock and one save. Nothing you see from above is a stand-in for something else at street level.

## Rules that decide everything else

1. **One proof at a time.** Only the specs of the current proof are worked on. All others keep their rows and wait.
2. **It counts when a player can see it.** A feature is done when it changes the published game, on a real device, at the agreed speed.
3. **Nature comes from math, people and machines from models.** Ground, rock, sand, water, sky and weather are calculated. People, vehicles and landmark buildings are authored models. Their surfaces get grain, wear and wetness from the same math.
4. **Detail lives where somebody is.** Away from every player the world runs as totals.
5. **Nothing is hard-coded.** No fixed map, fixed seed or second game behind the first.

## Scale

Everything is 1:1. A place is found through nested addresses, and each level has its own origin:

`galaxy -> star system -> body -> region -> building or vehicle -> room`

- Galaxies, systems and bodies are found by number and calculated from a seed on arrival. Only changes are stored, so the number of worlds costs nothing.
- One set of coordinates for everything does not work: a 64-bit number steps 2 m at one light year and 65 km at 50,000 light years. Inside its own level a position is exact to less than a millimetre, and the graphics card only sees distances from the camera.
- Crossing from one level to the next changes the origin and never the place. There is no loading screen.

## The ground

- The solid ground is one field, read as cubes that halve in size as you come closer. Drawing, collision and digging all read this field.
- Climate, biomes and rivers use the square cells of the six cube faces, which the river survey already uses. With equal angles the largest cell has 1.41 times the area of the smallest, so each cell carries its true area.
- Roads, plots and claims are free shapes on the ground, not cells.
- **There is no hexagon grid.** It would have been a third way to address the same ground.

## One shared world

- One server holds the truth: ground changes, buildings, people, traffic, money and agents. Everyone with access to the same Arbora can join.
- Sign-in, rights and real work go through Arbora. A game action can never do more than the person could do elsewhere, and real actions keep their approvals.
- Your own movement answers at once; the server confirms it.
- The world also runs alone on one device, without a server.

There are two ways to see it, and both show the same world:

| | Drawn by the device | Streamed |
|---|---|---|
| Who draws | Your device, at the level it can hold | A graphics host, sent as video |
| For | Everyone; the standard | Full graphics on a small device |
| Limit | The device | Each player takes a share of the graphics card |

A streamed session is admitted only when the graphics host has room. Otherwise the player is told so and gets the device's own picture. Its states are explicit: asked, starting, playing, reconnecting, ended.

## The platform inside the game

Agents are residents, running work is activity you can watch, and approvals are decided at city hall. What Arbora does not report is not shown as if it were real. The full table of functions and places follows with the second proof.

## Proofs, in order

| # | Proof | Done when |
|---|---|---|
| 1 | One beach from math, then with authored models in it | The owner likes the look; 60 frames per second at 1440p on a 2016 high-end card, and 60 on a 2022 phone at its level |
| 2 | One coastal district of about 1 km² | You walk, drive, build a road, see people and traffic, and give a real agent a task |
| 3 | Shared | Two people on two devices meet there, and one sees what the other builds |
| 4 | Streamed | The same district plays on a phone with the graphics host's picture, and the delay is measured |
| 5 | Up and back | You fly from the street to orbit and land at the same door, without a cut |
| 6 | Another world | You land on a second planet, build there and find it again |
| 7 | Far away | You reach another star system and another galaxy and come home |

After proof 1 the owner decides whether the browser stays the engine. A proof that misses its goal is solved or changed before the next one begins.

## What stays open

- Browser or native engine: decided by proof 1.
- How many players one graphics host can stream to: measured in proof 4.
- How many residents and vehicles the server can run in full detail: measured in proofs 2 and 3.
