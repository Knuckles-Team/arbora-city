// GAME-DIALOGUE-TREES-R006 — Test: Show text
// T-1006: Text displayed

import { describe, it, expect } from 'vitest';
import { createDialogueTree, addDialogueNode } from '../../../src/game/dialogue/dialogue/define.js';
import { startDialogue } from '../../../src/game/dialogue/dialogue/start.js';
import { buildDisplayState, getActiveDialogueText, getSpeakerName, getDialogueHistory } from '../../../src/game/dialogue/dialogue/display.js';

describe('GAME-DIALOGUE-TREES-R006 — Show text', () => {
  it('should return the active dialogue text', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Hello world', speaker: 'NPC' });
    const instance = startDialogue(tree);
    expect(getActiveDialogueText(instance)).toBe('Hello world');
  });

  it('should return the speaker name', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Hello', speaker: 'Merchant' });
    const instance = startDialogue(tree);
    expect(getSpeakerName(instance)).toBe('Merchant');
  });

  it('should build a display state', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Greeting', speaker: 'NPC' });
    const instance = startDialogue(tree);
    const display = buildDisplayState(instance);
    expect(display.activeLine?.text).toBe('Greeting');
    expect(display.speaker).toBe('NPC');
  });

  it('should return the full history', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'A', speaker: 'NPC' });
    const instance = startDialogue(tree);
    const history = getDialogueHistory(instance);
    expect(history).toHaveLength(1);
    expect(history[0].speaker).toBe('NPC');
  });
});
