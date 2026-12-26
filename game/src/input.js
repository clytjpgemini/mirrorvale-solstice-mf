// Keyboard, pointer-drag camera orbit, wheel zoom, and action trigger handler.

export function createInput(canvas, handlers) {
  const keys = new Set();
  let jumpQueued = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
    }
    const fresh = !keys.has(code);
    keys.add(code);
    handlers.onUserInteract?.();
    if (!fresh) return;

    if (code === 'Space') jumpQueued = true;
    else if (code === 'KeyE') handlers.onToggleMount?.();
    else if (code === 'KeyV') handlers.onRecallRover?.();
    else if (code === 'KeyG') handlers.onToggleGlider?.();
    else if (code === 'KeyF') handlers.onRotateTower?.();
    else if (code === 'KeyT') handlers.onCycleTime?.();
    else if (code === 'KeyM') handlers.onToggleAtlas?.();
    else if (code === 'KeyQ') handlers.onToggleSpyglass?.(true);
    else if (code === 'Escape') handlers.onEscape?.();
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (e.code === 'KeyQ') handlers.onToggleSpyglass?.(false);
  });

  canvas.addEventListener('pointerdown', (e) => {
    handlers.onUserInteract?.();
    if (e.button === 2) {
      handlers.onToggleSpyglass?.(true);
      return;
    }
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    handlers.onOrbit?.(dx, dy);
  });

  window.addEventListener('pointerup', (e) => {
    if (e.button === 2) handlers.onToggleSpyglass?.(false);
    dragging = false;
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    handlers.onZoom?.(e.deltaY);
  }, { passive: true });

  return {
    get forward() { return keys.has('KeyW') || keys.has('ArrowUp'); },
    get backward() { return keys.has('KeyS') || keys.has('ArrowDown'); },
    get left() { return keys.has('KeyA') || keys.has('ArrowLeft'); },
    get right() { return keys.has('KeyD') || keys.has('ArrowRight'); },
    get sprint() { return keys.has('ShiftLeft') || keys.has('ShiftRight'); },
    consumeJump() {
      const v = jumpQueued;
      jumpQueued = false;
      return v;
    },
  };
}
