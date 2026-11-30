// HUD subsystems public API
// GAME-HUD

export {
  Vector2,
  Rect,
  Color,
  ChatMessage,
  ChatChannel,
  ChatSource,
  HealthBarState,
  EntityType,
  MinimapEntity,
  MinimapState,
  KillfeedEntry,
  NotificationType,
  NotificationPriority,
  Notification,
  Objective,
  CompassDirection,
  CompassState,
  CrosshairStyle,
  CrosshairState,
  PingQuality,
  PingDisplayState,
  PlayerStats,
  TeamScore,
  ScoreboardState,
  DamageDirection,
  DamageIndicatorState,
  ChatDisplayState,
} from './types.ts';

// Chat
export {
  displayChatMessage,
  createChatDisplayState,
} from './chat/display.ts';
export {
  acceptChatInput,
  submitChatInput,
} from './chat/input.ts';
export {
  switchChatChannel,
  getCurrentChannel,
  ChannelOptions,
} from './chat/channel.ts';
export {
  sendChatMessage,
  sendAndDisplay,
  SendOptions,
} from './chat/send.ts';
export {
  filterChatMessages,
  isMessageFiltered,
  FilterOptions,
} from './chat/filter.ts';

// Chat Display
export {
  renderChatMessage,
  ChatRenderOptions,
} from './chat-display/render.ts';
export {
  formatChatMessageBySource,
  getChatSourceColor,
  FormatOptions,
} from './chat-display/format.ts';
export {
  storeChatMessage,
  searchChatHistory,
  getMessagesInRange,
  getRecentMessages,
  HistoryOptions,
} from './chat-display/history.ts';
export {
  scrollChatLog,
  pageUp,
  pageDown,
  ScrollOptions,
} from './chat-display/scroll.ts';

// Notifications
export {
  showNotification,
  getVisibleNotifications,
  isNotificationVisible,
  ShowOptions,
} from './notifications/show.ts';
export {
  dismissNotification,
  dismissAll,
  dismissByIndex,
  canDismiss,
} from './notifications/dismiss.ts';
export {
  autoDismissNotifications,
  cleanupDismissed,
  getRemainingTime,
  AutoDismissOptions,
} from './notifications/autodismiss.ts';
export {
  queueNotification,
  peekNextNotification,
  dequeueNext,
  isQueueEmpty,
  getQueueSize,
  QueueOptions,
} from './notifications/queue.ts';
export {
  insertPriorityNotification,
  promoteNotification,
  getPriorityLevel,
  PriorityOptions,
} from './notifications/priority.ts';
export {
  setNotificationText,
  createCustomNotification,
  truncateText,
  CustomTextOptions,
} from './notifications/custom.ts';

// Notification Types
export {
  classifyNotification,
  getNotificationType,
  getNotificationTypes,
  ClassificationOptions,
} from './notifications-types/classify.ts';
export {
  getNotificationIcon,
  assignNotificationIcon,
  getTypeEmoji,
} from './notifications-types/icon.ts';
export {
  sortNotificationsByPriority,
  getPriorityValue,
  filterByPriority,
} from './notifications-types/priority.ts';

// Objectives
export {
  renderObjectiveText,
  getAllObjectiveTexts,
  countActiveObjectives,
  ObjectiveTextOptions,
} from './objectives/text.ts';
export {
  renderObjectiveProgress,
  updateObjectiveProgress,
  ObjectiveProgressOptions,
} from './objectives/progress.ts';
export {
  renderObjectiveIcon,
  getObjectiveIconColor,
  ObjectiveTypeIcons,
} from './objectives/icon.ts';
export {
  markObjectiveComplete,
  markObjectiveIncomplete,
  areAllObjectivesComplete,
  findNextObjective,
  CompleteOptions,
} from './objectives/complete.ts';
export {
  reorderObjectives,
  getOrdering,
} from './objectives/reorder.ts';

// Scoreboard
export {
  toggleScoreboard,
  isScoreboardVisible,
  createScoreboardState,
  ToggleOptions,
} from './scoreboard/toggle.ts';
export {
  updatePlayerStats,
  getPlayerStats,
  getAllPlayerStats,
  StatsOptions,
} from './scoreboard/stats.ts';
export {
  sortScoreboard,
  getSortColumns,
  SortOptions,
} from './scoreboard/sort.ts';
export {
  getTeamScores,
  getTeamScore,
  getWinningTeam,
} from './scoreboard/team.ts';

// Health Bar
export {
  renderHealthBar,
  getHealthBarColor,
  HealthBarRenderOptions,
} from './health/render.ts';
export {
  updateHealthBar,
  createHealthState,
  HealthUpdateOptions,
} from './health/update.ts';
export {
  animateHealthDecrease,
  tickHealthDecrease,
  DecreaseOptions,
} from './health/decrease.ts';
export {
  pulseHealthBar,
  getPulseAlpha,
  PulseOptions,
} from './health/pulse.ts';
export {
  toggleHealthBarVisibility,
  setHealthBarVisibility,
} from './health/toggle.ts';

// Compass
export {
  renderCompass,
  createCompassState,
  CompassRenderOptions,
} from './compass/render.ts';
export {
  getCompassDirections,
  getDirectionByLabel,
  isDirectionVisible,
} from './compass/directions.ts';
export {
  updateCompassHeading,
  getCardinalDirection,
} from './compass/heading.ts';
export {
  setObjectiveMarker,
  clearObjectiveMarker,
  getObjectiveAngle,
} from './compass/marker.ts';

// Crosshair
export {
  renderCrosshair,
  createCrosshairState,
  CrosshairRenderOptions,
} from './crosshair/render.ts';
export {
  setCrosshairStyle,
  getAvailableStyles,
  isValidStyle,
  StyleChangeOptions,
} from './crosshair/style.ts';
export {
  setCrosshairGap,
  getCrosshairGap,
  increaseGap,
  decreaseGap,
  GapOptions,
} from './crosshair/gap.ts';
export {
  hideCrosshair,
  showCrosshair,
  toggleCrosshairVisibility,
} from './crosshair/hide.ts';
export {
  adjustCrosshairOnMovement,
  isCrosshairWide,
  MovementOptions,
} from './crosshair/move.ts';

// Killfeed
export {
  createKillfeedEntry,
  KillfeedEntryOptions,
  createKillfeedEntries,
} from './killfeed/create.ts';
export {
  displayKillfeed,
  getRecentKillfeed,
  KillfeedDisplayOptions,
} from './killfeed/display.ts';
export {
  fadeKillfeedEntry,
  fadeAllKillfeedEntries,
  FadeOptions,
} from './killfeed/fade.ts';
export {
  removeKilledEntry,
  cleanupFadedEntries,
  removeFaded,
} from './killfeed/remove.ts';

// Ping Display
export {
  setPingValue,
  getPingValue,
  createPingDisplayState,
  PingOptions,
} from './ping-display/value.ts';
export {
  colorPingByQuality,
  getColorForPing,
  getPingLabel,
} from './ping-display/color.ts';
export {
  getPingIcon,
  getIconForQuality,
  getColorForQuality,
} from './ping-display/icon.ts';

// Damage Indicator
export {
  flashDamageScreen,
  tickDamageFlash,
  isDamageFlashActive,
  createDamageIndicatorState,
  FlashOptions,
} from './damage-indicator/flash.ts';
export {
  setDamageDirection,
  clearDamageDirection,
  hasDamageDirection,
  getDamageArrowAngle,
  DirectionOptions,
} from './damage-indicator/direction.ts';
export {
  updateHealthOnDamage,
  getHealthPercentage,
  isCriticalHealth,
  DamageHealthOptions,
} from './damage-indicator/health.ts';
export {
  startDamagePulse,
  tickDamagePulse,
  isDamagePulseActive,
  DamagePulseOptions,
} from './damage-indicator/pulse.ts';

// Minimap
export {
  renderMinimap,
  createMinimapState,
  MinimapRenderOptions,
} from './minimap/render.ts';
export {
  drawPlayerIcon,
  createPlayerEntity,
  PlayerIconOptions,
} from './minimap/player.ts';
export {
  drawNpcIcon,
  createNpcEntity,
  drawNpcEntities,
} from './minimap/npcs.ts';
export {
  zoomMinimap,
  zoomMinimapBy,
  getZoomLevel,
  ZoomOptions,
} from './minimap/zoom.ts';
export {
  rotateMinimap,
  getEffectiveRotation,
  RotationOptions,
} from './minimap/rotate.ts';
export {
  drawEntityIcon,
  getIconColor,
  EntityIconOptions,
} from './minimap/icons.ts';

// Minimap Entities
export {
  showPlayerOnMinimap,
  getPlayerMinimapPosition,
  PlayerVisibilityOptions,
} from './minimap/entities/player.ts';
export {
  showNpcsOnMinimap,
  NpcVisibilityOptions,
} from './minimap/entities/npcs.ts';
export {
  showVehiclesOnMinimap,
  VehicleOptions,
} from './minimap/entities/vehicles.ts';
export {
  filterMinimapEntities,
  countByType,
  getUniqueTypes,
} from './minimap/entities/filter.ts';
export {
  changeMinimapZoom,
  zoomIn,
  zoomOut,
  resetZoom,
} from './minimap/entities/zoom.ts';

// Minimap Objectives
export {
  placeWaypoint,
  getWaypoint,
  isAtWaypoint,
  WaypointOptions,
} from './minimap/objectives/place.ts';
export {
  navigateToWaypoint,
  getDirectionToWaypoint,
  NavigationResult,
  NavigateOptions,
} from './minimap/objectives/navigate.ts';
export {
  calculateWaypointProgress,
  WaypointProgress,
  ProgressOptions,
} from './minimap/objectives/progress.ts';
export {
  removeWaypoint,
  clearWaypoints,
  hasWaypoint,
  getActiveWaypointId,
} from './minimap/objectives/remove.ts';

// Minimap Rotation
export {
  toggleNorthUp,
  getNorthUpHeading,
  isNorthUpActive,
  NorthUpOptions,
} from './minimap-rotation/northup.ts';
export {
  rotateByHeading,
  getEntityRotation,
  calculateAngle,
  HeadingRotationOptions,
} from './minimap-rotation/heading.ts';
export {
  animateMapRotation,
  updateRotationAnimation,
  cancelRotationAnimation,
  RotationAnimation,
} from './minimap-rotation/animate.ts';
