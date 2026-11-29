// AI Speech Recognition — Public API

export {
  type SpeechIntent,
  type SpeechStatus,
  type SpeechCommand,
  type AudioInput,
  type RecognitionResult,
} from './types.js';
export { recognizeSpeech, parseAudioChunk } from './recognition.js';
export { initAudioInput, getInput, processAudioFrame, stopAudioInput } from './audio-input.js';
