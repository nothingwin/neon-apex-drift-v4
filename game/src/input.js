// NEON APEX DRIFT v4 — input.js
// One input state for keyboard, mouse and touch. The game loop reads
// `input.state` (held keys) and `input.pressed` (edge-triggered, cleared
// once per frame by the loop). Menu buttons write into the same state via
// `input.click(x, y)`; UI modules poll `consumeClick()` against their own
// button rectangles.

export function createInput(canvas) {
  const state = {
    up: false, down: false, left: false, right: false, boost: false,
    pause: false, mute: false, confirm: false, back: false,
  };
  const pressed = {};
  const input = {
    state,
    pressed,
    mouse: { x: -1, y: -1, clicked: false, down: false },
    touch: {}, // filled by the touch bar in index.html
    anyKey: false,
  };

  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    Space: 'boost',
    KeyP: 'pause', Escape: 'back',
    Enter: 'confirm',
    KeyM: 'mute',
    KeyR: 'respawn',
  };

  function keyEvent(e, down) {
    const name = KEYMAP[e.code];
    if (!name) return;
    e.preventDefault();
    if (down && !state[name]) pressed[name] = true;
    state[name] = down;
    input.anyKey = true;
  }

  window.addEventListener('keydown', (e) => keyEvent(e, true));
  window.addEventListener('keyup', (e) => keyEvent(e, false));
  window.addEventListener('blur', () => {
    for (const k of Object.keys(state)) state[k] = false;
  });

  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = canvasPos(e);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = canvasPos(e);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.down = true;
    input.mouse.clicked = true;
    input.anyKey = true;
  });
  window.addEventListener('pointerup', () => {
    input.mouse.down = false;
  });

  // The touch bar (index.html) dispatches these; they map onto the same keys.
  window.addEventListener('apex-touch', (e) => {
    const k = e.detail.key;
    const map = { left: 'left', right: 'right', up: 'up', down: 'down', boost: 'boost' };
    const name = map[k];
    if (!name) return;
    if (e.detail.down && !state[name]) pressed[name] = true;
    state[name] = e.detail.down;
    input.anyKey = true;
  });

  // Edge-triggered read: true once per physical press.
  input.wasPressed = (name) => {
    if (pressed[name]) {
      pressed[name] = false;
      return true;
    }
    return false;
  };

  // Consume a mouse click inside rect {x,y,w,h} (canvas coords).
  input.consumeClick = (rect) => {
    if (!input.mouse.clicked) return false;
    const m = input.mouse;
    const hit = m.x >= rect.x && m.x <= rect.x + rect.w && m.y >= rect.y && m.y <= rect.y + rect.h;
    if (hit) input.mouse.clicked = false;
    return hit;
  };

  input.inRect = (rect) => {
    const m = input.mouse;
    return m.x >= rect.x && m.x <= rect.x + rect.w && m.y >= rect.y && m.y <= rect.y + rect.h;
  };

  // Called at the end of every frame: clears one-frame edges.
  input.endFrame = () => {
    for (const k of Object.keys(pressed)) pressed[k] = false;
    input.mouse.clicked = false;
    input.anyKey = false;
  };

  return input;
}
