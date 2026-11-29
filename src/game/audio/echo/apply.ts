// GAME-AUDIO-ECHO-R005 — Apply echo effect to a sound source

import { getAudioContext, getMasterGain } from '../init.js';
import { getEchoType, type EchoType } from './define.js';
import { createDelay } from './delay.js';
import { createFeedback } from './feedback.js';

/**
 * Apply an echo effect chain to a source AudioNode.
 * The chain is: source → delayNode → feedbackGain → delayNode (feedback loop)
 *                                            → masterGain (output)
 * @param source — the source AudioNode to apply echo to
 * @param echoType — echo type identifier or custom EchoType config
 * @returns the output gain node (post-echo) or error
 */
export function applyEcho(
  source: AudioNode,
  echoType: EchoType | string,
): { ok: true; output: GainNode } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  // Resolve echo type
  let params: EchoType;
  if (typeof echoType === 'string') {
    const type = getEchoType(echoType);
    if (!type) {
      return { ok: false, error: `Unknown echo type: ${echoType}` };
    }
    params = type;
  } else {
    params = echoType;
  }

  // Create delay node
  const delayResult = createDelay(params.delay);
  if (!delayResult.ok) {
    return delayResult;
  }
  const delayNode = delayResult.node;

  // Create feedback gain
  const feedbackResult = createFeedback(params.feedback);
  if (!feedbackResult.ok) {
    return feedbackResult;
  }
  const feedbackGain = feedbackResult.node;

  // Create output gain
  const outputGain = ctx.createGain();

  // Wire chain: source → delay → output
  source.connect(delayNode);
  delayNode.connect(outputGain);

  // Feedback loop: delay → feedback → delay
  delayNode.connect(feedbackGain);
  feedbackGain.connect(delayNode);

  // Connect to master
  outputGain.connect(getMasterGain()!);

  return { ok: true, output: outputGain };
}

/**
 * Apply a preset echo effect by name to a sound source.
 * @param source — source AudioNode
 * @param type — echo type name (e.g., 'delay', 'slap', 'canyon')
 * @returns the output gain node or error
 */
export function applyEchoByType(
  source: AudioNode,
  type: string,
): { ok: true; output: GainNode } | { ok: false; error: string } {
  return applyEcho(source, type);
}
