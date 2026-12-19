// spec: CITY-RENDER-R018
import { expect, it } from 'vitest'
import { weatherStep, forecast, particleLimit } from '../../../src/engine/planet/district-weather.js'

it('district_weather', () => {
  expect(particleLimit).toBeLessThanOrEqual(2400)
  const calendar = [0,29,30,60,90,120].map(day => forecast(42,day,'temperate','auto').season)
  expect(calendar).toEqual(['spring','spring','summer','autumn','winter','spring'])
  for (const mode of ['auto','clear','rain','fog','snow','autumn'] as const) {
    expect(weatherStep(mode,'auto')).toBe('auto')
    expect(weatherStep('auto',mode)).toBe(mode)
    expect(() => weatherStep(mode,'hail')).toThrow('INVALID_WEATHER_EVENT')
    const f = forecast(7,81,'dry',mode)
    expect(f).toEqual(forecast(7,81,'dry',mode))
    if (mode === 'snow') expect(f.season).toBe('winter')
    if (mode === 'autumn') expect(f.season).toBe('autumn')
  }
  const conditions = new Set(Array.from({length:360},(_,i) => forecast(13,i,'alpine','auto').weather))
  expect(conditions.size).toBe(4)
})
