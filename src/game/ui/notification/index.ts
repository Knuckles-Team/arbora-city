// <GAME-UI-NOTIFICATION-R001>
// <GAME-UI-NOTIFICATION-R002>
// <GAME-UI-NOTIFICATION-R003>
// <GAME-UI-NOTIFICATION-R004>
// <GAME-UI-NOTIFICATION-R005>
// Notification system public API

export {
  createNotification,
  renderNotification,
  createAndShowNotification,
  type NotificationEntry,
  type NotificationOptions,
  type NotificationType,
} from './create.js';

export {
  createNotificationDisplay,
  type DisplayConfig,
  type DisplayState,
  showNotification,
} from './display.js';

export {
  createNotificationQueue,
  type QueueConfig,
  type NotificationQueueState,
} from './queue.js';

export {
  dismissNotification,
  dismissIfExpired,
  dismissByType,
  dismissAll,
  type DismissResult,
} from './dismiss.js';

export {
  tickExpiration,
  startAutoExpiration,
  type ExpirationConfig,
  type ExpirationState,
} from './expire.js';
