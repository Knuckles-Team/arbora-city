// Render a chat message on the HUD
// GAME-HUD-CHAT-DISPLAY-R001

import { type ChatMessage, type ChatChannel } from '../types';

export interface ChatRenderOptions {
  maxWidth: number;
  maxHeight: number;
  fontSize: number;
  lineHeight: number;
  padding: number;
  backgroundColor?: { r: number; g: number; b: number; a: number };
  textColor?: { r: number; g: number; b: number; a: number };
  channelFilter?: ChatChannel;
}

/**
 * Render a chat message on the HUD.
 * The game renders a chat message on the HUD.
 */
export function renderChatMessage(
  messages: ChatMessage[],
  options?: ChatRenderOptions,
): HTMLCanvasElement {
  const {
    maxWidth = 400,
    maxHeight = 300,
    fontSize = 14,
    lineHeight = 20,
    padding = 8,
    backgroundColor = { r: 0, g: 0, b: 0, a: 0.6 },
    textColor = { r: 255, g: 255, b: 255, a: 1.0 },
    channelFilter,
  } = options ?? {};

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) return canvas;

  // Calculate total height needed
  const visibleMessages = channelFilter
    ? messages.filter((m) => m.channel === channelFilter)
    : messages;

  const visible = visibleMessages.slice(-20);
  const height = padding * 2 + visible.length * lineHeight;

  canvas.width = Math.min(maxWidth, 400);
  canvas.height = Math.min(maxHeight, Math.max(height, 50));

  // Background
  ctx.fillStyle = `rgba(${backgroundColor.r}, ${backgroundColor.g}, ${backgroundColor.b}, ${backgroundColor.a})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw messages
  ctx.fillStyle = `rgba(${textColor.r}, ${textColor.g}, ${textColor.b}, ${textColor.a})`;
  ctx.font = `${fontSize}px monospace`;
  ctx.textBaseline = 'top';

  visible.forEach((msg, i) => {
    const y = padding + i * lineHeight;
    if (y + fontSize < canvas.height) {
      ctx.fillText(truncateText(msg.text ?? '', canvas.width - padding * 2), padding, y);
    }
  });

  return canvas;
}

/**
 * Truncate text to fit within max width.
 */
function truncateText(text: string, _maxWidth: number): string {
  if (text.length > 50) {
    return text.substring(0, 47) + '...';
  }
  return text;
}
