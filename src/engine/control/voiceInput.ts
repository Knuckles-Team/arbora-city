// spec: CITY-CONTROL-R005.1

/**
 * Voice input (CITY-CONTROL-R005.1): the host supplies speech; the city keeps
 * no audio.
 *
 * The host passes an optional `speech` option — an object with `start()`,
 * `stop()` and the events `partial` and `final`. A push-to-talk control calls
 * `voiceInput.start()`. The city receives a transcript only: it keeps no audio
 * buffer, records none, stores none and sends none. Everything recorded or
 * returned is text. With no `speech` option the voice control does not exist
 * — `createVoiceInput` returns null and no control can be created.
 *
 * This module is browser code and never opens a connection to a speech
 * service: recognition happens in the host and the transcript arrives by
 * event.
 */

/** The events a host speech service emits, in arrival order: partial, then final. */
export type SpeechEvent = 'partial' | 'final'

/**
 * The host-supplied speech service. The city never constructs one: the host
 * passes it in. The `on` implementation is the only hook the city has.
 */
export interface SpeechService {
  start(): void
  stop(): void
  on(event: SpeechEvent, handler: (text: string) => void): void
  off?(event: SpeechEvent, handler: (text: string) => void): void
}

/** The transcript the city receives, always as text. */
export interface VoiceTranscript {
  text: string
  kind: SpeechEvent
}

export interface VoiceInput {
  /** The last transcript the host delivered, or null before any event. */
  readonly transcript: VoiceTranscript | null
  /** True while the service is running. */
  readonly active: boolean
  /** Start the service (idempotent — a second start while active does nothing). */
  start(): void
  /** Stop the service (idempotent — a stop while inactive does nothing). */
  stop(): void
}

export interface VoiceInputOptions {
  /** The host-supplied speech service. Without one the voice control does not exist. */
  readonly speech?: SpeechService
}

/**
 * Create the voice input. Returns null when the host supplies no valid speech
 * service — with no service there is no voice control. Everything the city
 * records — the transcript — is text; no audio-like value is stored.
 */
export function createVoiceInput(options: VoiceInputOptions): VoiceInput | null {
  const speech = options?.speech
  if (!speech || typeof speech.start !== 'function' || typeof speech.stop !== 'function' || typeof speech.on !== 'function') {
    return null
  }

  let transcript: VoiceTranscript | null = null
  let active = false

  const handler = (kind: SpeechEvent) => (text: string): void => {
    // The city keeps a transcript only. A non-text payload is ignored: the
    // invariant is that the transcript is always text.
    transcript = typeof text === 'string' ? { text, kind } : { text: '', kind }
  }
  const partial = handler('partial')
  const final = handler('final')

  speech.on('partial', partial)
  speech.on('final', final)

  return {
    get transcript() {
      return transcript
    },
    get active() {
      return active
    },
    start() {
      if (active) return
      active = true
      speech.start()
    },
    stop() {
      if (!active) return
      active = false
      speech.stop()
    },
  }
}
