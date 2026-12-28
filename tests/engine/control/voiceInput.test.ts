// spec: CITY-CONTROL-R005.1
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createVoiceInput, type SpeechService } from '../../../src/engine/control/voiceInput'

/** A stub speech service: records start/stop and the handlers it receives. */
function stubSpeech() {
  const handlers = { partial: [] as Array<(text: string) => void>, final: [] as Array<(text: string) => void> }
  const calls: string[] = []
  const speech: SpeechService = {
    start: () => calls.push('start'),
    stop: () => calls.push('stop'),
    on: (event, handler) => { handlers[event].push(handler) },
  }
  return { speech, handlers, calls }
}

describe('transcript_only_and_absent_without_a_host_service', () => {
  it('delivers the stub transcript as text, partial then final', () => {
    const { speech, handlers } = stubSpeech()
    const input = createVoiceInput({ speech })
    expect(input).not.toBeNull()
    expect(input!.active).toBe(false)
    expect(input!.transcript).toBeNull()

    input!.start()
    handlers.partial.forEach((h) => h('follow m'))
    expect(input!.transcript).toEqual({ text: 'follow m', kind: 'partial' })

    handlers.final.forEach((h) => h('follow me'))
    expect(input!.transcript).toEqual({ text: 'follow me', kind: 'final' })

    input!.stop()
    expect(input!.active).toBe(false)
  })

  it('start and stop are idempotent and toggle the active state', () => {
    const { speech, calls } = stubSpeech()
    const input = createVoiceInput({ speech })!
    input.start()
    input.start()
    expect(calls).toEqual(['start'])
    expect(input.active).toBe(true)
    input.stop()
    input.stop()
    expect(calls).toEqual(['start', 'stop'])
    expect(input.active).toBe(false)
  })

  it('keeps text only: a non-text payload cannot reach the transcript', () => {
    const { speech, handlers } = stubSpeech()
    const input = createVoiceInput({ speech })!
    handlers.partial.forEach((h) => h({ audio: new Uint8Array(8) } as unknown as string))
    expect(input.transcript).toEqual({ text: '', kind: 'partial' })
    expect(typeof input.transcript!.text).toBe('string')
  })

  it('returns null when the host supplies no speech service', () => {
    expect(createVoiceInput({})).toBeNull()
    expect(createVoiceInput({ speech: undefined })).toBeNull()
    expect(createVoiceInput({ speech: {} as SpeechService })).toBeNull()
  })

  it('stores and sends no audio anywhere in the city module', () => {
    // Every module under src/engine/control/ must be text-only.
    const dir = resolve(__dirname, '..', '..', '..', 'src', 'engine', 'control')
    const source = readdirSync(dir).flatMap((name) => (/\.(ts|js|mjs)$/.test(name) ? [readFileSync(join(dir, name), 'utf8')] : [])).join('\n')
    // No audio-like buffer, media or stream API may appear anywhere in the control layer.
    for (const token of ['AudioBuffer', 'AudioContext', 'MediaRecorder', 'createObjectURL', 'new Blob', 'webkitAudioContext']) {
      expect(source.includes(token), token).toBe(false)
    }
    // The transcription contract is text-only.
    expect(source).toMatch(/transcript/i)
  })
})
