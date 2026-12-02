// VOID TETHER — input.js
//
// One job: the keyboard. Thrust on the arrows or WASD, [T] TETHER,
// [X] RELEASE, [B] BURST, [O] ORBIT LOCK, [R] instant restart, [P] pause.
// A press answers on the same frame it lands — the feel rule (criterion 3).

/** A fresh input map: every key up, nothing pressed. */
export function createInput() {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    tether: false,
    release: false,
    burst: false,
    lock: false,
    restart: false,
    pause: false,
    pick1: false,
    pick2: false,
    pick3: false,
    // Edge presses: true only on the frame the key goes down, so one press
    // is one action and holding the key never fires it twice.
    pressed: {
      tether: false,
      release: false,
      burst: false,
      lock: false,
      restart: false,
      pause: false,
      pick1: false,
      pick2: false,
      pick3: false,
    },
  };
}

const KEYMAP = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  KeyT: 'tether',
  KeyX: 'release',
  KeyB: 'burst',
  KeyO: 'lock',
  KeyR: 'restart',
  KeyP: 'pause',
  Digit1: 'pick1',
  Digit2: 'pick2',
  Digit3: 'pick3',
};

/** Wire the keyboard to the input map. Returns an unbind function. */
export function bindInput(input, target) {
  const down = (event) => {
    const name = KEYMAP[event.code];
    if (name === undefined) return;
    event.preventDefault();
    if (!input[name]) input.pressed[name] = true;
    input[name] = true;
  };
  const up = (event) => {
    const name = KEYMAP[event.code];
    if (name === undefined) return;
    input[name] = false;
  };
  target.addEventListener('keydown', down);
  target.addEventListener('keyup', up);
  return () => {
    target.removeEventListener('keydown', down);
    target.removeEventListener('keyup', up);
  };
}

/** The thrust direction from the held keys, normalised. */
export function thrustVector(input) {
  let x = 0;
  let y = 0;
  if (input.left) x -= 1;
  if (input.right) x += 1;
  if (input.up) y -= 1;
  if (input.down) y += 1;
  if (x === 0 && y === 0) return { x: 0, y: 0 };
  const len = Math.sqrt(x * x + y * y);
  return { x: x / len, y: y / len };
}

/** Clear the edge presses at the end of a frame. */
export function clearPressed(input) {
  for (const key of Object.keys(input.pressed)) input.pressed[key] = false;
}
