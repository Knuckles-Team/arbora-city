# CITY-EMPIRE — Test Specification

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Unit Tests

### `tests/engine/empire/governance.test.ts`
- `GovernanceModel` has all fields: id, name, description, policyOptions, citizenParticipation, satisfactionWeight, visualEffects
- Democracy has citizenParticipation 0.8, 4 policy options (zoning, taxation, infrastructure, education)
- Autocracy has citizenParticipation 0.3, 4 policy options (taxation, infrastructure, security, propaganda)
- Technocracy has citizenParticipation 0.5, 4 policy options (research, infrastructure, automation, education)
- Council has citizenParticipation 0.6, 4 policy options (zoning, taxation, diplomacy, welfare)
- Selecting a model applies its policy options
- Changing from Democracy to Autocracy triggers `governance_change` event
- Democracy has +20% green space visual modifier; Autocracy has +15% fortified structures; Technocracy has +25% advanced infrastructure

### `tests/engine/empire/satisfaction.test.ts`
- 8 categories: housing, food, health, education, work, entertainment, safety, freedom
- Each category 0–100
- Overall is weighted average of categories
- Zoning increases housing by 5
- Taxation decreases freedom by 3
- Security increases safety by 8 but decreases freedom by 5
- Satisfaction history tracks daily scores
- Trend line shows +/- from previous period

### `tests/engine/empire/policies.test.ts`
- Policy types: zoning (5 categories), taxation (4), infrastructure (5), diplomacy (4), terraforming (3)
- Policy preview shows satisfaction effects, cost, and timeline
- Policy history records all actions with effects and outcomes

### `tests/engine/empire/diplomacy.test.ts`
- Diplomacy panel shows governance, economy, satisfaction, trade goods for target colony
- Diplomatic events generated (trade agreements, sanctions, alliances, conflicts, missions)
- Events visible in activity feed
- Events affect relations

### `tests/engine/empire/trade.test.ts`
- Trade route established between colonies
- Goods flow between colonies with capacity and travel time
- Trade route capacity and travel time calculated correctly

### `tests/engine/empire/relations.test.ts`
- Alliance proposal accepted
- Trade bonus between allies
- Shared research options
- Conflict proposal (sanctions, blockades, war)
- Conflict affects trade and military

### `tests/engine/empire/economy.test.ts`
- Colony economy tracks resources, trade impact, production
- Trade goods affect colony economy (raw materials → manufactured goods)
- Resource depletion visible to all colonies on same world

### `tests/engine/empire/evolution.test.ts`
- AI colonies evolve independently (governance shifts, infrastructure, population, satisfaction)
- Governance shifts based on satisfaction (Democracy→Autocracy if dissatisfaction high)
- Infrastructure improves over time
- Population fluctuates
- Natural disaster reduces infrastructure and satisfaction
- Economic collapse triggers protests
- Refugee flow from nearby crisis
- Satisfaction zero causes colony collapse (citizens disperse, city ruins)
- Subordinated colony declares independence (trade disruption, diplomatic consequences)

### `tests/engine/empire/identity.test.ts`
- `ColonyRecord` has all fields: id, name, governance, satisfaction, satisfactionHistory, governanceHistory, population, infrastructure, diplomacy, tradeRoutes, crises, visualIdentity
- Serialization round-trips correctly
- Democracy has green spaces visual modifier
- Autocracy has fortified structures visual modifier
- Technocracy has advanced infrastructure visual modifier
- Visual identity visible from surface and orbital views

## Browser Tests

### `e2e/empire.browser.ts`
- Mount the city
- Open governance panel → select Democracy model
- Policy panel applies zoning policy → satisfaction updates
- Satisfaction report shows 8 categories with scores
- Satisfaction trend shows +/- from previous period
- Open diplomacy panel → see other colonies' info
- Propose trade agreement → trade route established
- Trade route flows goods between colonies
- Alliance formed → trade bonus between allies
- AI colony evolves → governance shifts based on satisfaction
- Natural disaster crisis → infrastructure and satisfaction affected
- Colony collapses when satisfaction hits zero → citizens disperse
- Save city → colony records persist across reload
- Governance panel updates within one frame (60+ fps)
- Satisfaction report shows trends within one frame
- Diplomacy panel opens and updates within one frame
- Colony selection and visualization update within one frame
