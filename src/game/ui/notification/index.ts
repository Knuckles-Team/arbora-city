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
