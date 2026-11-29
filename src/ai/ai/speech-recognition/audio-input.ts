// GAME-AI-SPEECH-RECOGNITION-R003
// Audio input: Manage microphone input for speech recognition

import type { AudioInput, RecognitionResult } from './types.js';
import { parseAudioChunk } from './recognition.js';

let activeInput: AudioInput | null = null;

export function initAudioInput(deviceId?: string): AudioInput {
  const input: AudioInput = {
    deviceId: deviceId ?? 'default',
    sampleRate: 44100,
    bufferSize: 4096,
    isActive: true,
  };
  activeInput = input;
  return input;
}

export function getInput(): AudioInput | null {
  return activeInput;
}

export function processAudioFrame(buffer: Float32Array): RecognitionResult {
  if (!activeInput) {
    return { status: 'error', error: 'No audio input initialized', rawAudio: new Float32Array(0) };
  }

  if (!activeInput.isActive) {
    return { status: 'listening', rawAudio: new Float32Array(0) };
  }

  const status = parseAudioChunk(buffer);

  if (status === 'error') {
    return { status: 'error', error: 'Invalid audio buffer', rawAudio: buffer };
  }

  return { status, rawAudio: buffer };
}

export function stopAudioInput(): void {
  if (activeInput) {
    activeInput.isActive = false;
  }
}
