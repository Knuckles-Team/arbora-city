// GAME-AI-SPEECH-RECOGNITION-R001
// Speech recognition types: Define speech-related interfaces and enums

export type SpeechIntent = 'move' | 'attack' | 'follow' | 'stop' | 'help' | 'scan' | 'rest';
export type SpeechStatus = 'listening' | 'processing' | 'recognized' | 'error';

export interface SpeechCommand {
  rawText: string;
  intent: SpeechIntent;
  parameters: Record<string, string>;
  confidence: number;
  timestamp: number;
}

export interface AudioInput {
  deviceId: string;
  sampleRate: number;
  bufferSize: number;
  isActive: boolean;
}

export interface RecognitionResult {
  status: SpeechStatus;
  command?: SpeechCommand;
  error?: string;
  rawAudio: Float32Array;
}
