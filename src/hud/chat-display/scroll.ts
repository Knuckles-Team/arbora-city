// Scroll the chat log when full
// GAME-HUD-CHAT-DISPLAY-R004

import { ChatMessage } from '../types.ts';

export interface ScrollOptions {
  maxVisible: number;
  autoScroll: boolean;
}

/**
 * Scroll the chat log when full.
 * The game scrolls the chat log when full.
 */
export function scrollChatLog(
  messages: ChatMessage[],
  options?: ScrollOptions,
): { visible: ChatMessage[]; scrollTop: number } {
  const { maxVisible = 5, autoScroll = true } = options ?? {};

  const visibleCount = Math.min(messages.length, maxVisible);
  const scrollTop = messages.length - visibleCount;

  return {
    visible: messages.slice(scrollTop),
    scrollTop: autoScroll ? scrollTop : 0,
  };
}

/**
 * Page up through chat history.
 */
export function pageUp(
  messages: ChatMessage[],
  currentPage: number,
  pageSize: number,
): { page: number; visible: ChatMessage[] } {
  const maxPage = Math.max(0, Math.ceil(messages.length / pageSize) - 1);
  // Clamp current page to maxPage before decrementing
  const clampedCurrentPage = Math.min(currentPage, maxPage);
  const newPage = Math.max(0, clampedCurrentPage - 1);

  const start = Math.min(newPage * pageSize, messages.length - pageSize);
  const visible = messages.slice(start, start + pageSize);

  return { page: newPage, visible };
}

/**
 * Page down through chat history.
 */
export function pageDown(
  messages: ChatMessage[],
  currentPage: number,
  pageSize: number,
): { page: number; visible: ChatMessage[] } {
  const maxPage = Math.max(0, Math.ceil(messages.length / pageSize) - 1);
  const newPage = Math.min(maxPage, currentPage + 1);

  const start = Math.min(newPage * pageSize, messages.length - pageSize);
  const visible = messages.slice(start, start + pageSize);

  return { page: newPage, visible };
}
