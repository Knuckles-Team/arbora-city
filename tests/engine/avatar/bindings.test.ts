/**
 * @file bindings.test.ts
 * @description CITY-AVATAR-R013: the defaults table, a localStorage stub,
 * rebinds of horn to G and to E, and one reset. confirmRun has no default
 * key, so no single key press confirms an action from outside the dialog.
 */
// spec: CITY-AVATAR-R013
import { expect, it } from 'vitest'
import {
  BINDINGS_STORAGE_KEY,
  BIND_ACTIONS,
  currentBindings,
  defaultBindings,
  loadBindings,
  rebind,
  resetBindings,
} from '../../../src/engine/avatar/bindings'

it('rebind_conflict_reset_and_no_confirm_key', () => {
  // A clean slate: the stored table is gone and the module holds the defaults.
  localStorage.removeItem(BINDINGS_STORAGE_KEY)
  resetBindings()

  // The defaults table: the row's keyboard default for every action.
  const expectedKeys: Readonly<Record<string, string | null>> = {
    moveForward: 'KeyW',
    moveBack: 'KeyS',
    moveLeft: 'KeyA',
    moveRight: 'KeyD',
    sprint: 'ShiftLeft',
    jump: 'Space',
    interact: 'KeyE',
    exit: 'KeyX',
    horn: 'KeyF',
    camera: 'KeyC',
    photo: 'KeyP',
    captureFrame: 'F9',
    toggleHud: 'F3',
    pause: 'Pause',
    speedUp: 'BracketRight',
    speedDown: 'BracketLeft',
    openTools: 'KeyT',
    openApprovals: 'KeyY',
    followMission: 'KeyM',
    boardMission: 'KeyB',
    stopMission: 'KeyN',
    confirmRun: null,
    cancel: 'Escape',
    crouch: 'ControlLeft',
    prone: 'KeyZ',
    dodge: 'AltLeft',
    chat: 'Enter',
    scoreboard: 'Tab',
    primary: null,
    aim: null,
  }
  expect(BIND_ACTIONS).toHaveLength(30)
  for (const [action, code] of Object.entries(expectedKeys)) {
    expect(defaultBindings()[action].keyboard).toBe(code)
    expect(currentBindings()[action].keyboard).toBe(code)
  }

  // confirmRun has no default key.
  expect(defaultBindings().confirmRun.keyboard).toBeNull()

  // The mouse buttons bind the same way: primary Mouse 1, aim Mouse 2.
  expect(defaultBindings().primary.mouse).toBe(0)
  expect(defaultBindings().aim.mouse).toBe(2)

  // The gamepad buttons: A interacts, B exits, Y sprints.
  expect(defaultBindings().interact.gamepad).toBe('A')
  expect(defaultBindings().exit.gamepad).toBe('B')
  expect(defaultBindings().sprint.gamepad).toBe('Y')

  // Rebinding horn to G works, persists under the row's key, and reads back.
  const moved = rebind('horn', 'KeyG')
  expect(moved.ok).toBe(true)
  expect(currentBindings().horn.keyboard).toBe('KeyG')
  const stored: unknown = JSON.parse(localStorage.getItem(BINDINGS_STORAGE_KEY) ?? 'null')
  expect((stored as Record<string, { keyboard: string }>).horn.keyboard).toBe('KeyG')
  expect(loadBindings().horn.keyboard).toBe('KeyG')

  // Rebinding horn to E refuses: interact holds E, and the conflict names it.
  const clash = rebind('horn', 'KeyE')
  expect(clash.ok).toBe(false)
  if (!clash.ok) expect(clash.error).toBe('BINDING_CONFLICT')
  if (!clash.ok && clash.error === 'BINDING_CONFLICT') expect(clash.holder).toBe('interact')
  expect(currentBindings().horn.keyboard).toBe('KeyG')

  // A taken mouse button refuses too: aim holds Mouse 2.
  const mouseClash = rebind('horn', 'Mouse2')
  expect(mouseClash.ok).toBe(false)
  if (!mouseClash.ok) expect(mouseClash.error).toBe('BINDING_CONFLICT')
  if (!mouseClash.ok && mouseClash.error === 'BINDING_CONFLICT') expect(mouseClash.holder).toBe('aim')

  // Reset restores the defaults and drops the stored table.
  resetBindings()
  expect(currentBindings().horn.keyboard).toBe('KeyF')
  expect(localStorage.getItem(BINDINGS_STORAGE_KEY)).toBeNull()
  expect(loadBindings().horn.keyboard).toBe('KeyF')

  // A malformed stored table falls back to the defaults.
  localStorage.setItem(BINDINGS_STORAGE_KEY, '{"horn": "not a binding"}')
  expect(loadBindings().horn.keyboard).toBe('KeyF')
})
