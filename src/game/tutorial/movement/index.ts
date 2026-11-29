// GAME-TUTORIAL-MOVEMENT — Movement tutorial public API
// GAME-TUTORIAL-MOVEMENT-R001 through GAME-TUTORIAL-MOVEMENT-R006

export {
  teachWASD,
  trackMovement,
} from './wasd';

export {
  teachMouseLook,
  trackLook,
} from './mouse';

export {
  teachSprint,
  isSprinting,
} from './sprint';

export {
  teachJump,
  didJump,
} from './jump-tut';

export {
  teachCrouch,
  isCrouching,
} from './crouch';

export {
  teachInteraction,
  didInteract,
} from './interact';
