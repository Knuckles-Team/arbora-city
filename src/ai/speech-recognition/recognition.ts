// GAME-AI-SPEECH-RECOGNITION-R002
// Recognition core: Process speech input and extract commands

import type { SpeechIntent, SpeechCommand, RecognitionResult, SpeechStatus } from './types.js';

const COMMAND_PATTERNS: Record<SpeechIntent, RegExp[]> = {
  move: [/\b(?:move|go|advance|proceed|go to)\b\s*(?:to)?\s*(?:the)?\s*(\w+)/i],
  attack: [/\b(?:attack|shoot|engage|fire|strike)\b\s*(?:at)?\s*(?:the)?\s*(\w*)/i],
  follow: [/\b(?:follow|stay close|stick with)\b\s*(?:me)?\s*(?:behind)?/i],
  stop: [/\b(?:stop|halt|hold|freeze|stay)\b/i],
  help: [/\b(?:help|assist|support|reinforce)\b/i],
  scan: [/\b(?:scan|scout|look|recon)\b\s*(?:area|around|zone)?/i],
  rest: [/\b(?:rest|standby|wait|idle|hold)\b/i],
};

export function recognizeSpeech(text: string): RecognitionResult {
  if (!text || text.trim().length === 0) {
    return {
      status: 'error',
      error: 'Empty input',
      rawAudio: new Float32Array(0),
    };
  }

  for (const [intent, patterns] of Object.entries(COMMAND_PATTERNS) as [SpeechIntent, RegExp[]][]) {
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        const params: Record<string, string> = {};
        if (match[1]) {
          params.target = match[1];
        }

        return {
          status: 'recognized',
          command: {
            rawText: text,
            intent,
            parameters: params,
            confidence: 0.85 + Math.random() * 0.15,
            timestamp: Date.now(),
          },
          rawAudio: new Float32Array(0),
        };
      }
    }
  }

  return {
    status: 'recognized',
    command: {
      rawText: text,
      intent: 'stop',
      parameters: {},
      confidence: 0.3,
      timestamp: Date.now(),
    },
    rawAudio: new Float32Array(0),
  };
}

export function parseAudioChunk(buffer: Float32Array): SpeechStatus {
  if (buffer.length === 0) return 'error';

  const rms = Math.sqrt(buffer.reduce((sum, s) => sum + s * s, 0) / buffer.length);
  if (rms < 0.01) return 'listening';
  return 'processing';
}
