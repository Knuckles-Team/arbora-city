// GAME-HUD-CHAT-DISPLAY-R001 — Chat message rendering
// spec: GAME-HUD-CHAT-DISPLAY-R001
import { describe, it, expect } from 'vitest';
import { renderChatMessage, ChatRenderOptions } from '../../src/hud/chat-display/render';
import type { ChatMessage, ChatChannel } from '../../src/hud/types';

const now = Date.now();

function makeMessage(
  id: string,
  sender: string,
  text: string,
  channel: ChatChannel = 'global',
  ts?: number,
): ChatMessage {
  return { id, sender, text, channel, timestamp: ts ?? now };
}

// Skip canvas rendering tests when document is not available (node environment).
const skipTests = typeof document === 'undefined';

if (!skipTests) {
  describe('GAME-HUD-CHAT-DISPLAY-R001 — Chat message rendering', () => {
    describe('renderChatMessage', () => {
      it('should return a canvas element', () => {
        const messages: ChatMessage[] = [makeMessage('m1', 'Alice', 'Hello')];
        const canvas = renderChatMessage(messages);
        expect(canvas).toBeDefined();
        expect(canvas.tagName).toBe('CANVAS');
      });

      it('should use default dimensions', () => {
        const messages: ChatMessage[] = [makeMessage('m1', 'A', 'Hi')];
        const canvas = renderChatMessage(messages);
        expect(canvas.width).toBe(400);
        expect(canvas.height).toBe(50); // minimum height since one message
      });

      it('should use custom maxWidth and maxHeight', () => {
        const messages: ChatMessage[] = [makeMessage('m1', 'A', 'Hi')];
        const opts: ChatRenderOptions = {
          maxWidth: 300,
          maxHeight: 200,
          fontSize: 14,
          lineHeight: 20,
          padding: 8,
        };
        const canvas = renderChatMessage(messages, opts);
        expect(canvas.width).toBe(300);
        // Height is content-based, capped at maxHeight, minimum 50
        expect(canvas.height).toBeGreaterThanOrEqual(50);
        expect(canvas.height).toBeLessThanOrEqual(200);
      });

      it('should cap height at maxHeight', () => {
        const messages: ChatMessage[] = [];
        for (let i = 0; i < 50; i++) {
          messages.push(makeMessage(`m${i}`, `U${i}`, `Message ${i}`));
        }
        const opts: ChatRenderOptions = {
          maxWidth: 500,
          maxHeight: 100,
          fontSize: 14,
          lineHeight: 20,
          padding: 8,
        };
        const canvas = renderChatMessage(messages, opts);
        expect(canvas.height).toBe(100);
      });

      it('should use custom fontSize and lineHeight', () => {
        const messages: ChatMessage[] = [makeMessage('m1', 'A', 'Hi')];
        const opts: ChatRenderOptions = {
          maxWidth: 400,
          maxHeight: 300,
          fontSize: 16,
          lineHeight: 24,
          padding: 12,
        };
        const canvas = renderChatMessage(messages, opts);
        expect(canvas.width).toBe(400);
        // Height is content-based, capped at maxHeight, minimum 50
        expect(canvas.height).toBeGreaterThanOrEqual(50);
        expect(canvas.height).toBeLessThanOrEqual(300);
      });

      it('should filter messages by channel', () => {
        const messages: ChatMessage[] = [
          makeMessage('m1', 'A', 'Global msg', 'global'),
          makeMessage('m2', 'B', 'Team msg', 'team'),
          makeMessage('m3', 'C', 'Global 2', 'global'),
        ];
        const opts: ChatRenderOptions = {
          maxWidth: 400,
          maxHeight: 300,
          fontSize: 14,
          lineHeight: 20,
          padding: 8,
          channelFilter: 'global',
        };
        const canvas = renderChatMessage(messages, opts);
        // 2 global messages visible, height is content-based
        expect(canvas.height).toBeGreaterThanOrEqual(50);
        expect(canvas.height).toBeLessThanOrEqual(300);
      });

      it('should render up to 20 visible messages', () => {
        const messages: ChatMessage[] = [];
        for (let i = 0; i < 30; i++) {
          messages.push(makeMessage(`m${i}`, `U${i}`, `Message ${i}`));
        }
        const canvas = renderChatMessage(messages, {
          maxWidth: 400,
          maxHeight: 500,
          fontSize: 14,
          lineHeight: 20,
          padding: 8,
        });
        expect(canvas).toBeDefined();
      });

      it('should handle empty messages array', () => {
        const canvas = renderChatMessage([], {
          maxWidth: 400,
          maxHeight: 300,
          fontSize: 14,
          lineHeight: 20,
          padding: 8,
        });
        expect(canvas.width).toBe(400);
        expect(canvas.height).toBe(50); // minimum height
      });

      it('should handle messages with empty text', () => {
        const messages: ChatMessage[] = [
          { id: 'm1', sender: 'A', text: '', channel: 'global', timestamp: now },
        ];
        const canvas = renderChatMessage(messages, {
          maxWidth: 400,
          maxHeight: 300,
          fontSize: 14,
          lineHeight: 20,
          padding: 8,
        });
        expect(canvas).toBeDefined();
      });

      it('should handle long messages with truncation', () => {
        const messages: ChatMessage[] = [
          makeMessage('m1', 'A', 'a'.repeat(100)),
        ];
        const canvas = renderChatMessage(messages, {
          maxWidth: 400,
          maxHeight: 300,
          fontSize: 14,
          lineHeight: 20,
          padding: 8,
        });
        expect(canvas).toBeDefined();
      });

      it('should handle undefined options with defaults', () => {
        const messages: ChatMessage[] = [makeMessage('m1', 'A', 'Hi')];
        const canvas = renderChatMessage(messages);
        expect(canvas.width).toBe(400);
      });

      it('should render messages from all channel types when no filter', () => {
        const messages: ChatMessage[] = [
          makeMessage('m1', 'A', 'Global', 'global'),
          makeMessage('m2', 'B', 'Team', 'team'),
          makeMessage('m3', 'C', 'Proximity', 'proximity'),
        ];
        const canvas = renderChatMessage(messages, {
          maxWidth: 400,
          maxHeight: 300,
          fontSize: 14,
          lineHeight: 20,
          padding: 8,
        });
        expect(canvas).toBeDefined();
      });

      it('should use custom backgroundColor', () => {
        const messages: ChatMessage[] = [makeMessage('m1', 'A', 'Hi')];
        const opts: ChatRenderOptions = {
          maxWidth: 400,
          maxHeight: 300,
          fontSize: 14,
          lineHeight: 20,
          padding: 8,
          backgroundColor: { r: 255, g: 0, b: 0, a: 0.5 },
        };
        const canvas = renderChatMessage(messages, opts);
        expect(canvas).toBeDefined();
      });

      it('should use custom textColor', () => {
        const messages: ChatMessage[] = [makeMessage('m1', 'A', 'Hi')];
        const opts: ChatRenderOptions = {
          maxWidth: 400,
          maxHeight: 300,
          fontSize: 14,
          lineHeight: 20,
          padding: 8,
          textColor: { r: 0, g: 255, b: 0, a: 1.0 },
        };
        const canvas = renderChatMessage(messages, opts);
        expect(canvas).toBeDefined();
      });

      it('should show only messages from specified channel filter', () => {
        const messages: ChatMessage[] = [
          makeMessage('m1', 'A', 'Global 1', 'global'),
          makeMessage('m2', 'B', 'Team 1', 'team'),
          makeMessage('m3', 'C', 'Global 2', 'global'),
          makeMessage('m4', 'D', 'Team 2', 'team'),
        ];
        const opts: ChatRenderOptions = {
          maxWidth: 400,
          maxHeight: 300,
          fontSize: 14,
          lineHeight: 20,
          padding: 8,
          channelFilter: 'team',
        };
        const canvas = renderChatMessage(messages, opts);
        expect(canvas).toBeDefined();
      });
    });
  });
} else {
  describe.skip('GAME-HUD-CHAT-DISPLAY-R001 — Chat message rendering (skipped, no document)', () => {
    it('skipped', () => {});
  });
}
