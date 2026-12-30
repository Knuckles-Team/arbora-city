// spec: CITY-WORLD-R122
import { PROJECTS, scoreGovernor, type GovernorPolicy, type Project } from './governor.js'

export const expansionLots = 12
export type Construction = Exclude<Project, 'hold'>

export const costs: Record<Construction, number> = { farm: 145, housing: 220, workshop: 185 }
export const cashReserve = 60
const priorities = new Uint8Array(PROJECTS.length)

export interface SettlementEconomy {
  /** The game day (owned by `core/clock.ts`); the economy tick reads it, never advances it. */
  day: number
  population: number
  food: number
  treasury: number
  builds: Construction[]
  lastDecision: Project
}

export function initialSettlementEconomy(seed = 0): SettlementEconomy {
  return { day: 0, population: 16 + seed % 4, food: 42 + (seed >>> 3) % 15,
    treasury: 650 + (seed >>> 7) % 185, builds: [], lastDecision: 'hold' }
}

export function readSettlementEconomy(raw: unknown): SettlementEconomy {
  if (!raw || typeof raw !== 'object') return initialSettlementEconomy()
  const state = raw as Partial<SettlementEconomy>
  if (!Number.isSafeInteger(state.day) || state.day! < 0 ||
      !Number.isSafeInteger(state.population) || state.population! < 0 ||
      !Number.isSafeInteger(state.food) || state.food! < 0 ||
      !Number.isSafeInteger(state.treasury) || state.treasury! < 0 ||
      !Array.isArray(state.builds) || state.builds.length > expansionLots ||
      !state.builds.every(project => Object.hasOwn(costs, project)) ||
      !state.lastDecision || !PROJECTS.includes(state.lastDecision)) return initialSettlementEconomy()
  return { day: state.day!, population: state.population!, food: state.food!, treasury: state.treasury!,
    builds: [...state.builds], lastDecision: state.lastDecision }
}

export function settlementCapacity(builds: readonly Construction[], works: readonly string[] = []) {
  const capacity = { housing: 24, jobs: works.includes('road') ? 13 : 10, foodPerDay: works.includes('water') ? 17 : 11 }
  for (const project of builds) {
    if (project === 'farm') capacity.foodPerDay += 14
    else if (project === 'housing') capacity.housing += 11
    else capacity.jobs += 9
  }
  return capacity
}

const fraction = (value: number) => Math.max(0, Math.min(1, value))

/** The model ranks projects. This tick owns spending, food, jobs, and lot availability; the day belongs to the clock (`core/clock.ts`). */
export function tickSettlementEconomy(state: SettlementEconomy, policy: GovernorPolicy, works: readonly string[] = []): SettlementEconomy {
  const capacity = settlementCapacity(state.builds, works)
  const employed = Math.min(state.population, capacity.jobs)
  const food = Math.max(0, state.food + capacity.foodPerDay - state.population)
  let treasury = Math.max(0, state.treasury + employed * 3 - state.population)
  let lastDecision: Project = 'hold'
  let best = 0

  if (state.builds.length < expansionLots) {
    scoreGovernor({
      foodPressure: fraction(1 - food / Math.max(1, state.population * 3)),
      housingPressure: fraction((state.population + 5) / capacity.housing),
      jobPressure: fraction((state.population + 4 - employed) / Math.max(1, state.population)),
      reservePressure: fraction(1 - treasury / 220),
      labourAvailable: fraction((state.population - employed) / 12),
      growth: fraction(treasury / 650),
    }, priorities, policy)
    best = priorities[3]
    for (let i = 0; i < PROJECTS.length - 1; i++) {
      const project = PROJECTS[i] as Construction
      if (priorities[i] <= best || treasury - costs[project] < cashReserve) continue
      if (project === 'farm' && (capacity.foodPerDay >= state.population + 6 ||
          (food >= state.population * 3 && capacity.foodPerDay >= state.population - 4))) continue
      if (project === 'housing' && capacity.housing >= state.population + 8) continue
      if (project === 'workshop' && capacity.jobs >= state.population + 5) continue
      best = priorities[i]
      lastDecision = project
    }
  }

  let builds = state.builds
  if (lastDecision !== 'hold') {
    treasury -= costs[lastDecision]
    builds = [...builds, lastDecision]
  }
  const nextCapacity = settlementCapacity(builds, works)
  const population = food >= state.population && nextCapacity.housing > state.population &&
      nextCapacity.jobs + 5 > state.population ? state.population + 1 : state.population
  return { day: state.day, food, treasury, population, builds, lastDecision }
}
