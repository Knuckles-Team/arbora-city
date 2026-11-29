# GAME-CITY-STREETLIGHTS — Data model

Types this spec's rows add or use, by the file that owns them.

- `StreetLightType` (type) in `src/game/city/city/streetlights/streetlights.ts`.
- `StreetLight` (interface) in `src/game/city/city/streetlights/streetlights.ts`.
- `StreetLightManager` (class) in `src/game/city/city/streetlights/streetlights.ts`.
- `CityState` (interface) in `src/game/types/city.ts`.
- `TickResult` (interface) in `src/game/types/city.ts`.
- `CityConfig` (interface) in `src/game/types/city.ts`.
- Every record is plain data owned by `src/game/city/city/streetlights/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
