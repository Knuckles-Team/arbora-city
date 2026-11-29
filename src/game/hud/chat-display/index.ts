// Chat display HUD subsystem public API
// GAME-HUD-CHAT-DISPLAY

export {
  renderChatMessage,
  type ChatRenderOptions,
} from './render';
export {
  formatChatMessageBySource,
  getChatSourceColor,
  type FormatOptions,
} from './format';
export {
  storeChatMessage,
  searchChatHistory,
  getMessagesInRange,
  getRecentMessages,
  type HistoryOptions,
} from './history';
export {
  scrollChatLog,
  pageUp,
  pageDown,
  type ScrollOptions,
} from './scroll';
