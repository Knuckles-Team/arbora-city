# CITY-CRAFT — Data model

| Entity | Fields | Relations |
|---|---|---|
| Piece entry | id, family, size, mass, health, sockets, flags, utility port | One entry per catalog piece; recipes and builds refer to it by id |
| Socket | position, normal, kind | Belongs to one piece entry |
| Structure | piece instances with ids, poses and paints; history list | Owns its piece instances |
| Recipe | id, ingredients, station kind, time, outputs, category | Names item ids and one category |
| Craft job | recipe id, state, progress, station id | Belongs to one player |
| Item | id, type, stack limit, cooldown, effect | Held in inventory slots |
| Inventory | 40 slots, carry weight, equipment slots, loadouts | One per player |
