# CITY-EMPIRE — Data model

| Entity | Fields | Relations |
|---|---|---|
| Governance model | id, name, policy options, citizen participation, satisfaction weights, visual effects | One per colony |
| Colony record | id, name, governance, satisfaction, history, population, infrastructure, routes, crises, visual identity | Holds routes, crises and structures |
| System market | goods with price, supply, demand and 30 day history | One per system with a colony |
| Trade route | endpoints, distance, safety, profit per unit | Joins two systems |
| World event | kind, severity 1 to 5, scope systems, start tick, duration, state | Touches systems and routes |
| Megastructure | kind, stage, integrity, state, maintenance cost | Hosted by one colony |
| News item | headline, kind, source event id, tick, reach, trust | Cites one event or act |
