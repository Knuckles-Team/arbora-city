/**
 * @file weather.ts
 * @description The weather state machine (CITY-RENDER-R002.3): the four states, the legal edges and the path the alert
 * override of CITY-MAPPING-R002.31 requests through them. Scenery weather is seeded; only the override follows data.
 */
// spec: CITY-RENDER-R002.3

export const WEATHER_STATES = ['Clear', 'Overcast', 'Rain', 'Fog'] as const
export type WeatherState = (typeof WEATHER_STATES)[number]

/** The legal `Change { to }` edges. */
export const WEATHER_EDGES: Readonly<Record<WeatherState, readonly WeatherState[]>> = {
  Clear: ['Overcast', 'Fog'],
  Overcast: ['Clear', 'Rain', 'Fog'],
  Rain: ['Overcast'],
  Fog: ['Clear', 'Overcast'],
}

export class IllegalWeatherTransition extends Error {
  constructor(from: WeatherState, to: WeatherState) {
    super(`IllegalWeatherTransition: ${from} -> ${to}`)
    this.name = 'IllegalWeatherTransition'
  }
}

/** Apply `Change { to }`; any pair outside the edges raises. */
export function transitionWeather(from: WeatherState, to: WeatherState): WeatherState {
  if (!WEATHER_EDGES[from].includes(to)) throw new IllegalWeatherTransition(from, to)
  return to
}

/** The shortest chain of legal states from `from` to `to`, excluding `from`; empty when they are equal. */
export function weatherPath(from: WeatherState, to: WeatherState): WeatherState[] {
  if (from === to) return []
  const queue: WeatherState[][] = [[from]]
  const seen = new Set<WeatherState>([from])
  while (queue.length > 0) {
    const path = queue.shift() as WeatherState[]
    for (const next of WEATHER_EDGES[path[path.length - 1]]) {
      if (seen.has(next)) continue
      if (next === to) return [...path.slice(1), next]
      seen.add(next)
      queue.push([...path, next])
    }
  }
  return []
}
