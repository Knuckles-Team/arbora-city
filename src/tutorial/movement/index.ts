// GAME-TUTORIAL-MOVEMENT — Movement tutorial public API
// GAME-TUTORIAL-MOVEMENT-R001 through GAME-TUTORIAL-MOVEMENT-R006

export {
  teachWASD,
  trackMovement,
} from './wasd.ts';

export {
  teachMouseLook,
  trackLook,
} from './mouse.ts';

export {
  teachSprint,
  isSprinting,
} from './sprint.ts';

export {
  teachJump,
  didJump,
} from './jump-tut.ts';

export {
  teachCrouch,
  isCrouching,
} from './crouch.ts';

export {
  teachInteraction,
  didInteract,
} from './interact.ts';
