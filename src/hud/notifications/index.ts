// Notifications HUD subsystem public API
// GAME-HUD-NOTIFICATIONS

export {
  showNotification,
  getVisibleNotifications,
  isNotificationVisible,
  ShowOptions,
} from './show.ts';
export {
  dismissNotification,
  dismissAll,
  dismissByIndex,
  canDismiss,
} from './dismiss.ts';
export {
  autoDismissNotifications,
  cleanupDismissed,
  getRemainingTime,
  AutoDismissOptions,
} from './autodismiss.ts';
export {
  queueNotification,
  peekNextNotification,
  dequeueNext,
  isQueueEmpty,
  getQueueSize,
  QueueOptions,
} from './queue.ts';
export {
  insertPriorityNotification,
  promoteNotification,
  getPriorityLevel,
  PriorityOptions,
} from './priority.ts';
export {
  setNotificationText,
  createCustomNotification,
  truncateText,
  CustomTextOptions,
} from './custom.ts';
