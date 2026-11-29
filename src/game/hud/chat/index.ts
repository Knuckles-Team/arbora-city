// Chat HUD subsystem public API
// GAME-HUD-CHAT

export {
  displayChatMessage,
  createChatDisplayState,
  type ChatDisplayState,
  type ChatDisplayOptions,
} from './display';
export { acceptChatInput, submitChatInput, type InputOptions } from './input';
export { sendChatMessage, sendAndDisplay, type SendOptions } from './send';
export { switchChatChannel, getCurrentChannel, type ChannelOptions } from './channel';
export {
  storeChatMessage,
  getChatHistoryPage,
  searchChatHistory,
  type ChatHistory,
} from './history';
export { filterChatMessages, isMessageFiltered, type FilterOptions } from './filter';
export { showSenderName, formatMessageWithSender, type NameOptions } from './name';
export { autoScrollChat, scrollToMessage, type ScrollOptions } from './scroll';
