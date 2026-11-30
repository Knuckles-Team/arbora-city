// Chat HUD subsystem public API
// GAME-HUD-CHAT

export {
  displayChatMessage,
  createChatDisplayState,
  ChatDisplayState,
  ChatDisplayOptions,
} from './display.ts';
export { acceptChatInput, submitChatInput, InputOptions } from './input.ts';
export { sendChatMessage, sendAndDisplay, SendOptions } from './send.ts';
export { switchChatChannel, getCurrentChannel, ChannelOptions } from './channel.ts';
export {
  storeChatMessage,
  getChatHistoryPage,
  searchChatHistory,
  ChatHistory,
} from './history.ts';
export { filterChatMessages, isMessageFiltered, FilterOptions } from './filter.ts';
export { showSenderName, formatMessageWithSender, NameOptions } from './name.ts';
export { autoScrollChat, scrollToMessage, ScrollOptions } from './scroll.ts';
