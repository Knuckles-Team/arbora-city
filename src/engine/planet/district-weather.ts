// spec: CITY-RENDER-R018
import { mulberry32 } from '../core/prng.js'
import type { Region } from './district-biome.js'

export const particleLimit = 2200
const seasons = ['spring','summer','autumn','winter'] as const
const presets = ['auto','clear','fog','rain','snow','autumn'] as const
export type WeatherMode = typeof presets[number]
export function weatherStep(state: WeatherMode, event: string): WeatherMode {
  if (event === state) return state
  const target = presets.find(p => p === event)
  if (!target) throw new Error('INVALID_WEATHER_EVENT')
  return target
}

export function forecast(seed: number, day: number, region: Region, mode: WeatherMode) {
  const season = mode === 'snow' ? 'winter' : mode === 'autumn' ? 'autumn' : seasons[Math.floor(day / 30) % 4]
  const sample = mulberry32(seed ^ Math.imul(day+1, 0x45d9f3b))()
  const wet = region === 'maritime' ? .56 : region === 'dry' ? .16 : .39
  const freeze = season === 'winter' && region !== 'dry' || region === 'alpine' && season === 'spring'
  const weather = mode === 'autumn' ? 'clear' : mode !== 'auto' ? mode :
    sample < .095 ? 'fog' : sample < wet ? (freeze ? 'snow' : 'rain') : 'clear'
  return { season, weather, snow: weather === 'snow' ? .94 : freeze && weather !== 'rain' ? .54 : 0 }
}
export type Forecast = ReturnType<typeof forecast>
